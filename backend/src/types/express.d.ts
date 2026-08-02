import { ParamsDictionary } from "express-serve-static-core";

declare module "express-serve-static-core" {
  interface Request<P = ParamsDictionary, ResBody = any, ReqBody = any, ReqQuery = any> {
    user: any;
    params: Record<string, any>;
    query: any;
  }
}

export {};