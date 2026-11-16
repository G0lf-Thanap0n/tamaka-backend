import Elysia from "elysia";
import { authGuard } from "./authuser";
import { httpError } from "../utils/httpError";

type UserRole = "Admin" | "Manager" | "User";

// ----------------------------- AUTHORIZE ROLE CONTROLLER -----------------------------
/**
 * @middleware authorizeRole
 * @description Authorize a user role based on their JWT token
 * @action public
 */
export const authorizeRole = (...allowedRoles: UserRole[]) =>
  new Elysia({ name: "auth.role" })
    .use(authGuard)
    .onBeforeHandle({ as: "scoped" }, ({ user }) => {
      // Check if the user role is not in the allowed roles
      if (!user) {
        throw httpError(401, "Unauthorized: No token provided");
      }

      if (!allowedRoles.includes(user.user_role as UserRole)) {
        throw httpError(403, "Forbidden: Insufficient permissions");
      }
    });
