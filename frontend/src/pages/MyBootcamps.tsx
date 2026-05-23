import { useQuery } from '@tanstack/react-query';
import myBootcampsService from '@/api/services/myBootcamps.service';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, Calendar, Loader2, Award, UserCog, GraduationCap, ArrowRight } from 'lucide-react';

const MyBootcamps = () => {
  const navigate = useNavigate();

  const { data: bootcamps, isLoading } = useQuery({
    queryKey: ['my-bootcamps'],
    queryFn: myBootcampsService.getMyBootcamps,
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'lead_instructor':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-800 text-white border border-gray-900">
            <Award className="w-3.5 h-3.5" />
            Lead Instructor
          </span>
        );
      case 'helper':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-600 text-white border border-gray-700">
            <UserCog className="w-3.5 h-3.5" />
            Helper
          </span>
        );
      case 'student':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-400 text-white border border-gray-500">
            <GraduationCap className="w-3.5 h-3.5" />
            Student
          </span>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Bootcamps</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">View and manage your enrolled bootcamps</p>
      </div>

      {bootcamps && bootcamps.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bootcamps.map((bootcamp: any) => (
            <div
              key={bootcamp._id}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500 hover:shadow-lg transition-all cursor-pointer group"
              onClick={() => navigate(`/bootcamps/${bootcamp._id}`)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                  </div>
                  {bootcamp.isActive ? (
                    <span className="badge-active">ACTIVE</span>
                  ) : (
                    <span className="badge-inactive">INACTIVE</span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">
                  {bootcamp.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {bootcamp.description}
                </p>

                <div className="flex items-center justify-between mb-4">
                  {getRoleBadge(bootcamp.role)}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      <span>{bootcamp.studentCount || 0}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>{bootcamp.sessions?.length || 0}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 dark:text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
          <BookOpen className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Bootcamps Yet</h3>
          <p className="text-gray-600 dark:text-gray-400">
            You haven't been enrolled in any bootcamps yet. Contact your administrator for access.
          </p>
        </div>
      )}
    </div>
  );
};

export default MyBootcamps;
