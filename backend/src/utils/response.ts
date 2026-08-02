import { Response } from "express";

export interface PaginationPayload {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SendResponseOptions {
  status?: number;
  success?: boolean;
  data?: unknown;
  message?: string;
  pagination?: PaginationPayload;
}

export interface SendErrorOptions {
  status?: number;
  error?: string;
  message?: string;
  data?: unknown;
}

export function sendResponse(res: Response, {
  status = 200,
  success = true,
  data = null,
  message = "",
  pagination,
}: SendResponseOptions) {
  return res.status(status).json({ success, data, message, pagination });
}

export function sendError(res: Response, {
  status = 500,
  error = "Server Error",
  message = "Internal server error.",
  data = null,
}: SendErrorOptions) {
  // Keep the app's standard envelope while allowing an `error` field for clients/devs.
  return res.status(status).json({ success: false, data, message, error });
}

