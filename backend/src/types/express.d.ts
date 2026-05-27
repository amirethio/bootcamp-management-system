import { IUser } from "../models/User.model";

declare global {
  namespace Express {
    interface Request {
      user: any; // Adjust this type based on your actual user object structure
    }
  }
}

export {};