import Elysia from "elysia";
import { authGuard } from "./authuser";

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
    .onBeforeHandle(({ user, set }) => {
      if (!allowedRoles.includes(user.user_role)) {
        set.status = 403;
        return { error: "Forbidden: Insufficient permissions" };
      }
    });

// async ({ set, cookie: { access_token }, jwt }: Context & JWTContext) => {
//   return async ({ user, set }: { user: UserType; set: any }) => {
//     // Check if the user role is not Admin or Manager
//     if (!allowedRoles.includes(user.user_role)) {
//       set.status = 403;
//       return { error: "Forbidden: Insufficient permissions" };
//     }
//   };
// };
