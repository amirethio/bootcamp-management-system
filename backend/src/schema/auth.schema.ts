import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

export const confirmPasswordSchema = z.object({
  password: z.string().min(1, "Password is required"),
  confirmPassword: z.string().min(1, "Confirm Password is required"),
  token: z.string().min(1, "Token is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(255),
  newPassword: z.string().min(8).max(255),
});

export const updateProfileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.email().optional(),
  username: z.string().optional(),
});

//for service params
export type ConfirmPasswordSchema = z.infer<typeof confirmPasswordSchema>;

export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;

export type UpdateProfileSchema = z.infer<typeof updateProfileSchema>;
