import { Role, Status } from "../utils/constants";

export type DivisionId = string;

export type CreateUserInput = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: Role;
  division?: DivisionId;
  status: Status;
};

export type loginUserInput = {
  email: string;
  password: string;
};
export type ListUsersQuery = {
  role?: Role;
  division?: string;
  status?: Status;
  search?: string;
  page?: number;
  limit?: number;
};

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
}

export type UpdateUserInput = Partial<CreateUserInput>;
