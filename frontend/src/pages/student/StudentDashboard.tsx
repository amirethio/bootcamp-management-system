import { useAuthStore } from "@/store/authStore";
import { useQuery } from "@tanstack/react-query";
import myBootcampsService from "@/api/services/myBootcamps.service";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  Clock,
  Loader2,
  Award,
  UserCog,
  GraduationCap,
} from "lucide-react";

const StudentDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: myBootcamps, isLoading } = useQuery({
    queryKey: ["my-bootcamps"],
    queryFn: myBootcampsService.getMyBootcamps,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "lead_instructor":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-800 dark:bg-gray-700 text-white border border-gray-900 dark:border-gray-600">
            <Award className="w-3 h-3" />
            Lead Instructor
          </span>
        );
      case "helper":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-600 dark:bg-gray-600 text-white border border-gray-700 dark:border-gray-500">
            <UserCog className="w-3 h-3" />
            Helper
          </span>
        );
      case "student":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-400 dark:bg-gray-500 text-white border border-gray-500 dark:border-gray-400">
            <GraduationCap className="w-3 h-3" />
            Student
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        {/* <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.firstName}!
        </h1> */}
        <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
          Manage your bootcamps and track student progress.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                My Bootcamps
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {myBootcamps?.length || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Total Students
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {myBootcamps?.reduce(
                  (acc, b) => acc + (b.studentCount || 0),
                  0,
                ) || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Pending Submissions
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                --
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>
      </div>

      {/* My Bootcamps Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            My Bootcamps
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Bootcamps you're teaching or assisting
          </p>
        </div>

        {myBootcamps && myBootcamps.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Bootcamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Students
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Sessions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {myBootcamps.map((bootcamp: any) => (
                  <tr
                    key={bootcamp._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => navigate(`/bootcamps/${bootcamp._id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-gray-700 dark:text-gray-300 font-semibold text-sm">
                            {bootcamp.name.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {bootcamp.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {bootcamp.description?.substring(0, 50)}...
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getRoleBadge(bootcamp.role)}</td>
                    <td className="px-6 py-4">
                      {bootcamp.isActive ? (
                        <span className="badge-active">ACTIVE</span>
                      ) : (
                        <span className="badge-inactive">INACTIVE</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {bootcamp.studentCount || 0}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {bootcamp.sessions?.length || 0}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 px-6">
            <BookOpen className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              No bootcamps assigned yet.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Contact your administrator to get assigned to a bootcamp.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
