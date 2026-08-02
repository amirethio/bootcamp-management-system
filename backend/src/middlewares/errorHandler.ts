import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors/AppError";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error(err);

  // Zod
  if (err?.name === "ZodError") {
    return res.status(400).json({
      statusCode: 400,
      message: "Invalid input data",
    });
  }

  // Mongo duplicate key
  if (err?.code === 11000) {
    return res.status(409).json({
      statusCode: 409,
      message: "Duplicate field value",
    });
  }

  // Your AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      statusCode: err.statusCode,
      message: err.message,
    });
  }

  // fallback
  return res.status(500).json({
    statusCode: 500,
    message: "Something went wrong",
  });
}
