import { Request, Response, NextFunction } from "express";
import {cleanBody} from './../utils/sanitizerBody'

export function sanitizeBody(req: Request, res: Response, next: NextFunction) {
  if (req.body && typeof req.body === "object") {
    req.body = cleanBody(req.body);
  }

  next();
}