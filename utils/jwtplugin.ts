import { jwt } from "@elysia/jwt";

type JWTPayload = {
  sub: string;
  username: string;
  role: "User" | "Manager" | "Admin";
};

export interface JWTContext {
  jwt: {
    sign: (payload: JWTPayload) => Promise<string>;
  };
}

export const jwtPlugin = jwt({
  name: "jwt",
  secret: process.env.JWT_SECRET!,
  exp: "15m",
});
