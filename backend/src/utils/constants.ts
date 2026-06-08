export const ROLES = ["superadmin", "admin", "student"] as const;
export const STATUSES = ["Active", "Suspended", "Graduated"] as const;
export const USER_SAFE_FIELDS =
  "firstName lastName username email role status createdAt updatedAt division";
export type Role = (typeof ROLES)[number];
export type Status = (typeof STATUSES)[number];
