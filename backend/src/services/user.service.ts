import mongoose from "mongoose";
import Division from "../models/Division.model";
import User from "../models/User.model";
import { UpdateUserInput } from "../schema/user.schema";
import type { CreateUserInput, ListUsersQuery, UserSafeFields } from "../types/user.types";
import type { Status } from "../utils/constants";
import { USER_SAFE_FIELDS } from "../utils/constants";
import { AppError } from "../utils/errors/AppError";
import { generateRandomPassword, passwordHash } from "../utils/password";
import { sendWelcomeEmail } from "./mail.service";



export async function createUser(data: CreateUserInput) {
  const randomPassword = generateRandomPassword(12);
  if (data.division) {
    const division = await Division.findById(data.division);
    if (!division) throw new AppError("Division not found", 404);
  }

  const hasedPassword = await passwordHash(randomPassword);

  const user =  await User.create({
    firstName: data.firstName,
    lastName: data.lastName,
    username: data.username,
    email: data.email,
    password: hasedPassword,
    role: data.role,
    division: data.division,
    status: data.status,
  });
  
  
  await sendWelcomeEmail({
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    randomPassword,
  });

  return user;
}

export async function listUsers(queryData: ListUsersQuery) {
  let { role, status, division, search, page, limit } = queryData;

  let filter: Record<string, any> = {};

  page = Number(page) || 1;
  limit = Number(limit) || 20;
  const skip = (page - 1) * limit;

  if (role) filter.role = role;
  if (status) filter.status = status;

  if (division) {
    const foundDivision = mongoose.isValidObjectId(division)
      ? await Division.findById(division)
      : await Division.findOne({ name: division });

    if (!foundDivision) {
      throw new AppError("Division not found.", 404);
    }
    filter.divisions = foundDivision._id;
  }
  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: "i" } },
      { lastName: { $regex: search, $options: "i" } },
      { username: { $regex: search, $options: "i" } },
    ];
  }

  const total = await User.countDocuments(filter);

  const users = await User.find(filter)
    .populate("division")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select(USER_SAFE_FIELDS);

  return users;
}

export async function getUserById(id: string) {
  const user = await User.findById(id)
    .populate("division")
    .select(USER_SAFE_FIELDS)
    .lean();

  if (!user) {
    throw new AppError("User not found.", 404);
  }
  return user;
}

export async function updateUser(id: string, newUserData: UpdateUserInput) {
  if (newUserData.division) {
    const division = await Division.findById(newUserData.division);
    if (!division) {
      throw new AppError("Division not found.", 404);
    }
  }
  const user = await User.findByIdAndUpdate(
    id,
    { $set: newUserData },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("division")
    .select(USER_SAFE_FIELDS);

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  return user;
}

export async function deleteUser(id:string) {
    const deletedUser = await User.findByIdAndDelete(id).select(USER_SAFE_FIELDS).lean();
    if (!deletedUser) {
      throw new AppError("User not found.", 404);
    }
  return deletedUser;
}

export async function updateStatus(id: string, status: Status) {
  const user = await User.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true },
  ).select(USER_SAFE_FIELDS).lean();
  
  if (!user) {
    throw new AppError("User not found.", 404);
  }
  return user;
}


