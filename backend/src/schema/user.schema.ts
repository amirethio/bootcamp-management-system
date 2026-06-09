import {z} from 'zod'
import { ROLES, STATUSES } from '../utils/constants'
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const createUserSchema = z.object({
  firstName: z.string().min(2, "firstName is required.").trim(),
  lastName: z.string().min(2, "lastName is required.").trim(),
  username: z.string().min(3, "username is required.").trim(),
  email: z.string().email("Invalid email address.").trim(),
  role: z.enum(ROLES, { message: "invalid role" }),
  division: z.string().trim().optional(),
  status: z.enum(STATUSES, {
    message: `status must be one of: ${STATUSES.join(", ")}.`,
  }),
});

export const listUsersQuerySchema = z.object({
  role: z.enum(ROLES).optional(),
  status: z.enum(STATUSES).optional(),
  division: z.string().trim().optional(),
  search: z.string().trim().optional(),

  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export const updateUserSchema = z
  .object({
    firstName: z.string().trim().min(2).optional(),
    lastName: z.string().trim().min(2).optional(),
    username: z.string().trim().min(3).optional(),
    email: z.string().email().trim().toLowerCase().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(ROLES).optional(),
    status: z.enum(STATUSES).optional(),
    division: z.string().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });


export const UserStatusSchema = z.enum(STATUSES);