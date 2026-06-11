import bcrypt from "bcrypt";
import { Request, Response } from "express";
import UserModel from "../models/User.model";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../utils/jwtHelper";

import { z } from "zod";
import {
  ChangePasswordSchema,
  UpdateProfileSchema,
} from "../controllers/auth.controller";
import { loginUserInput } from "../types/user.types";
import { USER_SAFE_FIELDS } from "../utils/constants";
import { AppError } from "../utils/errors/AppError";
import { sendResetEmail } from "./mail.service";
const confirmPasswordSchema = z.object({
  password: z.string().min(1, "Password is required"),
  confirmPassword: z.string().min(1, "Confirm Password is required"),
});

export const login = async (userData: loginUserInput) => {
  const user = await UserModel.findOne({ email: userData.email }).select(
    "+password",
  );
  if (!user) throw new AppError("Invalid email or password", 401);
  if (user.status === "suspended")
    throw new AppError(
      "Your account is suspended. Please contact administration.",
      403,
    );

  const isPasswordValid = await bcrypt.compare(
    userData.password,
    user.password,
  );
  console.log(isPasswordValid);
  if (!isPasswordValid) throw new AppError("Invalid email or password", 401);

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save();
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    email: user.email,
    role: user.role,
    status: user.status,
    accessToken: accessToken,
    refreshToken: refreshToken,
  };
};

export const refreshToken = async (refreshToken: string) => {
  const decoded = verifyRefreshToken(refreshToken);
  const user = await UserModel.findById(decoded.id);
  if (!user || user.refreshToken !== refreshToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);
  user.refreshToken = newRefreshToken;
  await user.save();
  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const resetRequest = async (email: string) => {
  const user = await UserModel.findOne({ email }).select("_id firstName email");
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const resetToken = generateAccessToken(user);

  const resetLink = `${process.env.FRONTEND_URL}?token=${resetToken}`;
  await sendResetEmail(email, resetLink, user.firstName);
};

export const resetConfirm = async (password: string, token: string) => {
  const decoded = verifyAccessToken(token);
  if (!decoded) {
    throw new AppError("Invalid or expired token", 400);
  }

  const user = await UserModel.findById(decoded.id).select("+password");
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  user.password = hashedPassword;
  user.refreshToken = null;
  await user.save();
};

export const changePassword = async (
  newPassData: ChangePasswordSchema,
  id: String,
) => {
  const user = await UserModel.findById(id).select("+password");
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const isMatch = await bcrypt.compare(
    newPassData.currentPassword,
    user.password,
  );
  if (!isMatch) {
    throw new AppError("Current password is incorrect", 401);
  }
  const hashedPassword = await bcrypt.hash(newPassData.newPassword, 10);
  user.password = hashedPassword;
  user.refreshToken = null;
  await user.save();
};



export const updateProfile = async (
  newUserData: UpdateProfileSchema,
  id: string,
) => {
  const user = await UserModel.findByIdAndUpdate(id, newUserData, { new: true })
    .select(USER_SAFE_FIELDS)
    .lean();

  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
};

export const logout = async (id: string) => {
  const user = await UserModel.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  user.refreshToken = null;
  await user.save();
};

export const profile = async (id:string) => {
    const user = await UserModel.findById(id).select(USER_SAFE_FIELDS);
  if (!user) {
      throw new AppError("User not found", 404);
    }
    return user;
};
