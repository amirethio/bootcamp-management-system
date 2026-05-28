export const ROLES = ["Admin", "Instructor", "Student"] as const;
export const STATUSES = ["Active", "Suspended", "Graduated"] as const;

export type Role = typeof ROLES[number];
export type Status = typeof STATUSES[number];

