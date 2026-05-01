import apiClient from '../client';

export interface Resource {
  _id: string;
  title: string;
  type: 'PDF' | 'Image' | 'ZIP' | 'Link';
  url: string;
  division?: string;
  session?: string;
  uploadedBy: {
    _id: string;
    firstName: string;
    lastName?: string;
    email: string;
  };
  bootcamp: string;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResourceDto {
  title: string;
  type: 'PDF' | 'Image' | 'ZIP' | 'Link';
  url?: string; // For Link type
  file?: File; // For file upload types
  division?: string;
  session?: string;
}

export interface UpdateResourceMetadataDto {
  title?: string;
  url?: string;
  type?: 'PDF' | 'Image' | 'ZIP' | 'Link';
}

export const resourceService = {
  // Create resource (file upload or link)
  createResource: async (bootcampId: string, data: CreateResourceDto): Promise<Resource> => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('type', data.type);

    if (data.url) {
      formData.append('url', data.url);
    }

    if (data.file) {
      formData.append('file', data.file);
    }

    if (data.division) {
      formData.append('division', data.division);
    }

    if (data.session) {
      formData.append('session', data.session);
    }

    const response = await apiClient.post(`/bootcamps/${bootcampId}/resources`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.resource;
  },

  // Get all resources for a bootcamp
  getResources: async (bootcampId: string): Promise<Resource[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/resources`);
    return response.data.resources || [];
  },

  // Get single resource by ID
  getResourceById: async (bootcampId: string, resourceId: string): Promise<Resource> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/resources/${resourceId}`);
    return response.data.resource;
  },

  // Download resource (increments download count)
  downloadResource: async (bootcampId: string, resourceId: string): Promise<{ url: string; downloadCount: number }> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/resources/${resourceId}/download`);
    return response.data;
  },

  // Delete resource
  deleteResource: async (bootcampId: string, resourceId: string): Promise<void> => {
    await apiClient.delete(`/bootcamps/${bootcampId}/resources/${resourceId}`);
  },

  // Update resource metadata
  updateResourceMetadata: async (
    bootcampId: string,
    resourceId: string,
    data: UpdateResourceMetadataDto
  ): Promise<Resource> => {
    const response = await apiClient.put(`/bootcamps/${bootcampId}/resources/${resourceId}`, data);
    return response.data.resource;
  },
};
