import { jwt } from "@elysia/jwt";
import { t } from "elysia";

// --------------- JWT Payload type ---------------
type JWTPayload = {
  sub: string;
  username: string;
  role: "User" | "Manager" | "Admin";
};

// --------------- JWT Context ---------------
export interface JWTContext {
  jwt: {
    sign: (payload: JWTPayload & { exp: number }) => Promise<string>;
    verify: (token: string) => Promise<JWTPayload | false>;
  };
}

// --------------- JWT Plugin ---------------
export const jwtPlugin = jwt({
  name: "jwt",
  secret: process.env.JWT_SECRET!,
  schema: t.Object({
    sub: t.String(),
    username: t.String(),
    role: t.Union([
      t.Literal("User"),
      t.Literal("Manager"),
      t.Literal("Admin"),
    ]),
  }),
});

// export const jwtPlugin = new Elysia().use(
//   jwt({
//     name: "jwt",
//     secret: process.env.JWT_SECRET!,
//     exp: "15m",
//   }),
// );
