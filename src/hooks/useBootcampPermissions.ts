import { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Bootcamp } from '@/types';

export interface BootcampPermissions {
  canManageStudents: boolean;
  canManageSessions: boolean;
  canManageTasks: boolean;
  canManageGroups: boolean;
  canViewAnalytics: boolean;
  canManageAttendance: boolean;
  userRole: 'Instructor' | 'Helper' | 'Student' | null;
  isLeadInstructor: boolean;
  isInstructor: boolean;
  isHelper: boolean;
  isStudent: boolean;
}

export const useBootcampPermissions = (bootcamp?: Bootcamp): BootcampPermissions => {
  const { user, viewMode } = useAuthStore();

  return useMemo(() => {
    // If in Admin View mode, grant all permissions
    if (user?.role === 'Admin' && viewMode === 'Admin') {
      return {
        canManageStudents: true,
        canManageSessions: true,
        canManageTasks: true,
        canManageGroups: true,
        canViewAnalytics: true,
        canManageAttendance: true,
        userRole: null,
        isLeadInstructor: false,
        isInstructor: false,
        isHelper: false,
        isStudent: false,
      };
    }

    // Find user's membership in this bootcamp
    const membership = bootcamp?.members?.find((m) => m.user._id === user?._id);
    const userRole = membership?.role || null;

    // Check if user is the lead instructor
    const isLeadInstructor =
      typeof bootcamp?.leadInstructor === 'object'
        ? bootcamp.leadInstructor._id === user?._id
        : bootcamp?.leadInstructor === user?._id;

    const isInstructor = userRole === 'Instructor' || isLeadInstructor;
    const isHelper = userRole === 'Helper';

    // Instructors and lead instructors have full permissions
    if (isInstructor) {
      return {
        canManageStudents: true,
        canManageSessions: true,
        canManageTasks: true,
        canManageGroups: true,
        canViewAnalytics: true,
        canManageAttendance: true,
        userRole: 'Instructor',
        isLeadInstructor,
        isInstructor: true,
        isHelper: false,
        isStudent: false,
      };
    }

    // Helpers have limited permissions
    if (isHelper) {
      return {
        canManageStudents: false,
        canManageSessions: false,
        canManageTasks: true,
        canManageGroups: true,
        canViewAnalytics: false,
        canManageAttendance: true,
        userRole: 'Helper',
        isLeadInstructor: false,
        isInstructor: false,
        isHelper: true,
        isStudent: false,
      };
    }

    // Students have no management permissions
    return {
      canManageStudents: false,
      canManageSessions: false,
      canManageTasks: false,
      canManageGroups: false,
      canViewAnalytics: false,
      canManageAttendance: false,
      userRole: 'Student',
      isLeadInstructor: false,
      isInstructor: false,
      isHelper: false,
      isStudent: true,
    };
  }, [bootcamp, user, viewMode]);
};
