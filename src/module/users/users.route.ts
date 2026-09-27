import { Elysia, t } from "elysia";
import {
  signupUser,
  loginUser,
  logoutUser,
  updateUser,
} from "./users.controller";
import { jwtPlugin } from "../../../utils/jwtplugin";

export const usersRoute = new Elysia({ prefix: "/api/users" })

  .use(jwtPlugin)

  // waiting for fix validation all route 🏗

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

  .post("/login", loginUser as any, {
    body: t.Object({
      user_username: t.String(),
      user_password: t.String(),
    }),
  })

  .post("/update", updateUser as any, {
    body: t.Object({
      user_name: t.Optional(t.String()),
      user_surname: t.Optional(t.String()),
      user_username: t.Optional(t.String()),
      user_password: t.Optional(t.String()),
      user_department: t.Optional(
        t.Union([
          t.Literal("สำนักปลัด"),
          t.Literal("สาธารณสุข"),
          t.Literal("กองคลัง"),
          t.Literal("งานป้องกันภัย"),
        ]),
      ),
    }),
  })

  .post("/logout", logoutUser);
