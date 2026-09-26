import { Elysia, t } from "elysia";
import { signupUser, loginUser } from "./users.controller";
import { jwtPlugin } from "../../../utils/jwtplugin";

export const usersRoute = new Elysia({ prefix: "/api/users" })

  .use(jwtPlugin)

  .post("/signup", signupUser, {
    body: t.Object({
      user_name: t.String(),
      user_surname: t.String(),
      user_username: t.String(),
      user_password: t.String(),
      user_department: t.Union([
        t.Literal("สำนักปลัด"),
        t.Literal("สาธารณสุข"),
        t.Literal("กองคลัง"),
        t.Literal("งานป้องกันภัย"),
      ]),
    }),
  })

  // waiting for fix validation 🏗
  .post("/login", loginUser as any, {
    body: t.Object({
      user_username: t.String(),
      user_password: t.String(),
    }),
  });
