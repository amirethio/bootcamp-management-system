import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resourceService, Resource, CreateResourceDto, UpdateResourceMetadataDto } from '@/api/services/resource.service';
import { FileText, Link as LinkIcon, Image, Archive, Download, Loader2, X, Upload } from 'lucide-react';

interface ResourceLibraryProps {
  bootcampId: string;
  canManage: boolean;
}

export const ResourceLibrary = ({ bootcampId, canManage }: ResourceLibraryProps) => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [deletingResource, setDeletingResource] = useState<Resource | null>(null);
  const queryClient = useQueryClient();

  const { data: resources, isLoading } = useQuery({
    queryKey: ['resources', bootcampId],
    queryFn: () => resourceService.getResources(bootcampId),
  });

  const createResourceMutation = useMutation({
    mutationFn: (data: CreateResourceDto) => resourceService.createResource(bootcampId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources', bootcampId] });
      setShowUploadModal(false);
      setShowLinkModal(false);
    },
  });

  const updateResourceMutation = useMutation({
    mutationFn: ({ resourceId, data }: { resourceId: string; data: UpdateResourceMetadataDto }) =>
      resourceService.updateResourceMetadata(bootcampId, resourceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources', bootcampId] });
      setShowEditModal(false);
      setSelectedResource(null);
    },
  });

  const deleteResourceMutation = useMutation({
    mutationFn: (resourceId: string) => resourceService.deleteResource(bootcampId, resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources', bootcampId] });
    },
  });

  const downloadResourceMutation = useMutation({
    mutationFn: (resourceId: string) => resourceService.downloadResource(bootcampId, resourceId),
    onSuccess: (data) => {
      window.open(data.url, '_blank');
    },
  });

  const handleDownload = (resource: Resource) => {
    downloadResourceMutation.mutate(resource._id);
  };

  const handleDelete = (resource: Resource) => {
    setDeletingResource(resource);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deletingResource) {
      await deleteResourceMutation.mutateAsync(deletingResource._id);
      setShowDeleteModal(false);
      setDeletingResource(null);
    }
  };

  const handleEdit = (resource: Resource) => {
    setSelectedResource(resource);
    setShowEditModal(true);
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'PDF':
        return <FileText className="w-8 h-8 text-red-500" />;
      case 'Image':
        return <Image className="w-8 h-8 text-blue-500" />;
      case 'ZIP':
        return <Archive className="w-8 h-8 text-yellow-500" />;
      case 'Link':
        return <LinkIcon className="w-8 h-8 text-green-500" />;
      default:
        return <FileText className="w-8 h-8 text-gray-500" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const baseClasses = 'px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide';
    switch (type) {
      case 'PDF':
        return `${baseClasses} bg-red-100 text-red-700`;
      case 'Image':
        return `${baseClasses} bg-blue-100 text-blue-700`;
      case 'ZIP':
        return `${baseClasses} bg-yellow-100 text-yellow-700`;
      case 'Link':
        return `${baseClasses} bg-green-100 text-green-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {canManage && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Resource Library</h2>
            <p className="text-gray-600 mt-1">Manage bootcamp resources and materials</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowLinkModal(true)}
              className="btn-secondary flex items-center gap-2"
            >
              <LinkIcon className="w-4 h-4" />
              Add Link
            </button>
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload File
            </button>
          </div>
        </div>
      )}

      {(!resources || resources.length === 0) ? (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="font-bold">No resources available</p>
          {canManage && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-primary mt-4 inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload First Resource
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((resource) => (
            <div
              key={resource._id}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getResourceIcon(resource.type)}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{resource.title}</h3>
                    <span className={getTypeBadge(resource.type)}>{resource.type}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Uploaded by</span>
                  <span className="text-gray-900 font-medium">
                    {resource.uploadedBy.firstName} {resource.uploadedBy.lastName || ''}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Downloads</span>
                  <span className="text-gray-900 font-bold">{resource.downloadCount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Added</span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(resource.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => handleDownload(resource)}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm"
                  disabled={downloadResourceMutation.isPending}
                >
                  <Download className="w-4 h-4" />
                  {resource.type === 'Link' ? 'Open' : 'Download'}
                </button>
                {canManage && (
                  <>
                    <button
                      onClick={() => handleEdit(resource)}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium px-3 py-1 hover:bg-blue-50 rounded transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(resource)}
                      className="text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 hover:bg-red-50 rounded transition-colors"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload File Modal */}
      {showUploadModal && (
        <UploadFileModal
          onClose={() => setShowUploadModal(false)}
          onSubmit={(data: CreateResourceDto) => createResourceMutation.mutate(data)}
          isLoading={createResourceMutation.isPending}
        />
      )}

      {/* Add Link Modal */}
      {showLinkModal && (
        <AddLinkModal
          onClose={() => setShowLinkModal(false)}
          onSubmit={(data: CreateResourceDto) => createResourceMutation.mutate(data)}
          isLoading={createResourceMutation.isPending}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && selectedResource && (
        <EditMetadataModal
          resource={selectedResource}
          onClose={() => {
            setShowEditModal(false);
            setSelectedResource(null);
          }}
          onSubmit={(data: UpdateResourceMetadataDto) =>
            updateResourceMutation.mutate({ resourceId: selectedResource._id, data })
          }
          isLoading={updateResourceMutation.isPending}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deletingResource && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Delete Resource</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete "{deletingResource.title}"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingResource(null);
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="btn-primary flex-1 bg-red-600 hover:bg-red-700"
                disabled={deleteResourceMutation.isPending}
              >
                {deleteResourceMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface UploadFileModalProps {
  onClose: () => void;
  onSubmit: (data: CreateResourceDto) => void;
  isLoading: boolean;
}

const UploadFileModal = ({ onClose, onSubmit, isLoading }: UploadFileModalProps) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'PDF' | 'Image' | 'ZIP'>('PDF');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && file) {
      onSubmit({ title: title.trim(), type, file });
    }
  };

  const getAcceptedFileTypes = () => {
    switch (type) {
      case 'PDF':
        return '.pdf';
      case 'Image':
        return 'image/*';
      case 'ZIP':
        return '.zip,.rar,.7z';
      default:
        return '*';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Upload File</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Enter resource title"
              required
            />
          </div>

          <div>
            <label className="label">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'PDF' | 'Image' | 'ZIP')}
              className="input"
            >
              <option value="PDF">PDF Document</option>
              <option value="Image">Image</option>
              <option value="ZIP">ZIP Archive</option>
            </select>
          </div>

          <div>
            <label className="label">File</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="input"
              accept={getAcceptedFileTypes()}
              required
            />
            {file && (
              <p className="text-xs text-gray-500 mt-1">
                Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                'Upload'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface AddLinkModalProps {
  onClose: () => void;
  onSubmit: (data: CreateResourceDto) => void;
  isLoading: boolean;
}

const AddLinkModal = ({ onClose, onSubmit, isLoading }: AddLinkModalProps) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && url.trim()) {
      onSubmit({ title: title.trim(), type: 'Link', url: url.trim() });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Link</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Enter link title"
              required
            />
          </div>

          <div>
            <label className="label">URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="input"
              placeholder="https://example.com"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                'Add Link'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EditMetadataModalProps {
  resource: Resource;
  onClose: () => void;
  onSubmit: (data: UpdateResourceMetadataDto) => void;
  isLoading: boolean;
}

const EditMetadataModal = ({ resource, onClose, onSubmit, isLoading }: EditMetadataModalProps) => {
  const [title, setTitle] = useState(resource.title);
  const [url, setUrl] = useState(resource.url || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updates: UpdateResourceMetadataDto = {};

    if (title.trim() !== resource.title) {
      updates.title = title.trim();
    }

    if (resource.type === 'Link' && url.trim() !== resource.url) {
      updates.url = url.trim();
    }

    if (Object.keys(updates).length > 0) {
      onSubmit(updates);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Metadata</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Enter resource title"
              required
            />
          </div>

          {resource.type === 'Link' && (
            <div>
              <label className="label">URL</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="input"
                placeholder="https://example.com"
                required
              />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
