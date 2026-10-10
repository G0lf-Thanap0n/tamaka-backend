import Elysia, { Context } from "elysia";
import { jwtPlugin } from "../utils/jwtplugin";
import { findUserById } from "../db/schema/queries/users.query";

// ----------------------------- AUTHENTICATE USER CONTROLLER -----------------------------
/**
 * @middleware authenticateUser
 * @description Authenticate a user based on their JWT token and check if the user active status for suspended
 * @action public
 */

// ----------------------------- AuthUser for user -----------------------------
export type AuthUser = {
  user_id: string;
  user_name: string;
  user_surname: string;
  user_username: string;
  user_department: "สำนักปลัด" | "สาธารณสุข" | "กองคลัง" | "งานป้องกันภัย";
  user_role: "Admin" | "Manager" | "User";
  user_image: string | null;
  user_active: boolean;
  user_status: boolean;
  created_at: Date;
  updated_at: Date;
};

// ----------------------------- AuthContext for controller -----------------------------
export type AuthContext = Context & {
  user: AuthUser;
};

// ----------------------------- AUTH GUARD -----------------------------
export const authGuard = new Elysia({
  name: "auth.guard",
})
  .use(jwtPlugin)
  .derive({ as: "scoped" }, async ({ cookie: { access_token }, jwt, set }) => {
    const token = (access_token.value as string) || undefined;

    // check if the token is provided
    if (!token) {
      set.status = 401;
      throw new Error("Unauthorized: No token provided");
    }

    const payload = await jwt.verify(token);

    //  check if the payload is valid
    if (!payload) {
      set.status = 401;
      throw new Error("Unauthorized: Invalid token or expired token");
    }

    const user = await findUserById(payload.sub);

    // check if the user exists and is active
    if (!user) {
      set.status = 401;
      throw new Error("Unauthorized: User not found");
    }

    if (!user.user_active) {
      set.status = 403;
      throw new Error("Forbidden: User account is inactive");
    }

    return {
      user,
    };
  });
