import type { AuthUser } from "../middleware/authuser";

type RuntimeEnvironment = "development" | "production" | string | undefined;

/** Public session shape returned by login, signup and refresh responses. */
export interface AuthSessionUser {
  id: string;
  username: string;
  name: string;
  surname: string;
  image: string | null;
  role: AuthUser["user_role"];
  department: AuthUser["user_department"];
  active: boolean;
}

/** Map a database user row to the public session shape (never exposes secrets). */
export function mapAuthUser(
  user: Pick<
    AuthUser,
    | "user_id"
    | "user_name"
    | "user_surname"
    | "user_username"
    | "user_role"
    | "user_department"
    | "user_image"
    | "user_active"
  >,
): AuthSessionUser {
  return {
    id: user.user_id,
    username: user.user_username,
    name: user.user_name,
    surname: user.user_surname,
    image: user.user_image,
    role: user.user_role,
    department: user.user_department,
    active: user.user_active,
  };
}

export function getAccessTokenCookieOptions(environment: RuntimeEnvironment) {
  return {
    httpOnly: true,
    maxAge: 15 * 60 * 1000,
    secure: environment === "production",
    sameSite: "lax" as const,
    path: "/",
  };
}

export const runtimeEnvironment = Bun.env.NODE_ENV ?? "development";
