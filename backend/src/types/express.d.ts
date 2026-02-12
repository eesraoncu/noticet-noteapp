import type { Request } from "express";

declare module "express-serve-static-core" {
  interface Request {
    user?: {
      id: string;
      email?: string;
    };
  }
}

export type AuthenticatedRequest = Request & {
  user: {
    id: string;
    email?: string;
  };
};
