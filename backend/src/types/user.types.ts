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

export type UpdateUserInput = Partial<CreateUserInput>;
