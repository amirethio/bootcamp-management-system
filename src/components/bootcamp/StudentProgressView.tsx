import { useQuery } from '@tanstack/react-query';
import { groupService } from '@/api/services/group.service';
import { GroupProgressTracking } from './GroupProgressTracking';
import { Loader2, Users } from 'lucide-react';

interface StudentProgressViewProps {
  bootcampId: string;
}

export const StudentProgressView = ({ bootcampId }: StudentProgressViewProps) => {
  const { data: myGroup, isLoading, error } = useQuery({
    queryKey: ['my-group', bootcampId],
    queryFn: () => groupService.getMyGroup(bootcampId),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (error || !myGroup) {
    return (
      <div className="text-center py-12">
        <Users className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Not Assigned to a Group
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          You haven't been assigned to a group yet. Contact your instructor for more information.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h3 className="font-bold text-blue-900 dark:text-blue-200 mb-1">Your Group</h3>
        <p className="text-blue-800 dark:text-blue-300 text-lg font-semibold">{myGroup.name}</p>
        {myGroup.description && (
          <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">{myGroup.description}</p>
        )}
      </div>

      <GroupProgressTracking
        bootcampId={bootcampId}
        groupId={myGroup._id}
        canManage={true}
      />
    </div>
  );
};
