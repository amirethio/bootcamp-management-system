export const ROLES = ["superadmin", "admin", "student"] as const;
export const STATUSES = ["active", "suspended", "graduated"] as const;
export const USER_SAFE_FIELDS =
  "firstName lastName username email role status createdAt updatedAt division";
export type Role = (typeof ROLES)[number];
export type Status = (typeof STATUSES)[number];

//jexport const USER_SAFE_FIELDS =
  // "firstName lastName username email role status createdAt updatedAt division";
  export type UserSafeFields = {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    role: Role;
    status: Status;
    createdAt: Date;
    updatedAt: Date;
    division: string;
  };