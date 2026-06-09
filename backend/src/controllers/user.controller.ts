import { NextFunction, Request, Response } from "express";
import * as userService from "../services/user.service";
import { AppError } from "../utils/errors/AppError";
import { createUserSchema , listUsersQuerySchema , updateUserSchema , UserStatusSchema } from "../schema/user.schema";



export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const validatedUser = createUserSchema.safeParse(req.body);
    if (!validatedUser.success) {
      throw new AppError("Invalid user data.", 400);
    }
    const response = await userService.createUser(validatedUser.data);

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        firstName: response.firstName,
        lastName: response.lastName,
        username: response.username,
        email: response.email,
        role: response.role,
        division: response.division,
        status: response.status,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const validatedQuery = listUsersQuerySchema.safeParse(req.query);
    if (!validatedQuery.success) {
      throw new AppError("Invalid query parameters.", 400);
    }
    const response = await userService.listUsers(validatedQuery.data);

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
}

export async function getUserById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id as string;
    const response = await userService.getUserById(id);
    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    console.log(req.body)
    const id = req.params.id as string;
    const validatedData = updateUserSchema.safeParse(req.body);
    if (!validatedData.success) {
      throw new AppError( "Validation Error", 400 )
    }
    const response = await userService.updateUser(id, validatedData.data);
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id as string;
    const response = await userService.deleteUser(id);
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
}


export async function updateStatus(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id as string;
    const status = UserStatusSchema.parse(req.body.status);
    if (!status) {
      throw new AppError("Status is required", 400);
    }
    const response = await userService.updateStatus(id, status);
    res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
}

