import { NextFunction, Request, Response } from "express";

import { z } from "zod";
import * as authService from "../services/auth.service";
import { AppError } from "../utils/errors/AppError";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

const confirmPasswordSchema = z.object({
  password: z.string().min(1, "Password is required"),
  confirmPassword: z.string().min(1, "Confirm Password is required"),
  token: z.string().min(1, "Token is required"),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(255),
  newPassword: z.string().min(8).max(255),
});

const updateProfileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.email().optional(),
  username: z.string().optional(),
});

//exported types for service params
export type ConfirmPasswordSchema = z.infer<typeof confirmPasswordSchema>;

export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;

export type UpdateProfileSchema = z.infer<typeof updateProfileSchema>;

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const valdatedData = loginSchema.safeParse(req.body);
    if (!valdatedData.success) {
      throw new AppError("Username and password are required", 400);
    }
    const reposnse = await authService.login(valdatedData.data);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: reposnse,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new AppError("Refresh token is required", 400);
    const Response = await authService.refreshToken(refreshToken);
    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: Response,
    });
  } catch (error) {
    next(error);
  }
};

export const resetRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new AppError("Email is required", 400);
    }
    await authService.resetRequest(email);
    res.status(200).json({
      success: true,
      message: "Password reset link sent to your email",
    });
  } catch (error) {
    next(error);
  }
};

export const resetConfirm = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = confirmPasswordSchema.safeParse(req.body);
    if (!validatedData.success) {
      throw new AppError("Invalid data or expired token", 400);
    }
    const response = await authService.resetConfirm(
      validatedData.data.password,
      validatedData.data.token,
    );
    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = changePasswordSchema.safeParse(req.body);
    const { id } = req.user;
    if (!validatedData.success) {
      throw new AppError("Current and new Password are required", 400);
    }
    const response = await authService.changePassword(validatedData.data, id);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.user;
    const validatedData = updateProfileSchema.safeParse(req.body);
    if (!validatedData.success) {
      throw new AppError("Invalid Data", 400);
    }
    const response = await authService.updateProfile(validatedData.data, id);
    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.user;
    await authService.logout(id);
    res.status(200).json({
      success: true,
      message: "Logout successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const profile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.user;
    const response = await authService.profile(id);
    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};
