import { Elysia } from "elysia";
import { jwt } from "@elysia/jwt";

// JWT Payload type
type JWTPayload = {
  sub: string;
  username: string;
  role: "User" | "Manager" | "Admin";
};

// JWT Context
export interface JWTContext {
  jwt: {
    sign: (payload: JWTPayload) => Promise<string>;
    verify: (token: string) => Promise<JWTPayload | false>;
  };
}

export const jwtPlugin = jwt({
  name: "jwt",
  secret: process.env.JWT_SECRET!,
  exp: "15m",
});

// export const jwtPlugin = new Elysia().use(
//   jwt({
//     name: "jwt",
//     secret: process.env.JWT_SECRET!,
//     exp: "15m",
//   }),
// );
