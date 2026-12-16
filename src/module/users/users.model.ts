import { t } from "elysia";
import { createInsertSchema } from "drizzle-typebox";
import { usersTable } from "../../../db/schema/users.schema";

// ----------------------------- Params Model for UPDATE ROUTE 🕒 -----------------------------
export const paramsUserId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsUserIdType = typeof paramsUserId.static;

// ----------------------------- Query Model for GET ALL USERS ROUTE 🕒 -----------------------------
export const usersListQuerySchema = t.Object({
  page: t.Optional(
    t.String({
      pattern: "^[0-9]+$",
      description: "Page number (1-based)",
    }),
  ),
  pageSize: t.Optional(
    t.String({
      pattern: "^[0-9]+$",
      description: "Number of records per page",
    }),
  ),
});

export type UsersListQueryType = typeof usersListQuerySchema.static;

// ----------------------------- Cookie Model 🍪 -----------------------------
export const userCookie = t.Object({
  access_token: t.Optional(t.String()),
  refresh_token: t.Optional(t.String()),
});

export type UserCookieType = typeof userCookie.static;

// ----------------------------- Body Model for LOGIN ROUTE 💪 -----------------------------
const userLoginBodySchema = createInsertSchema(usersTable.users, {
  user_username: (schema) =>
    t.String({ ...schema, minLength: 1, maxLength: 50 }),
  user_password: (schema) =>
    t.String({ ...schema, minLength: 6, maxLength: 50 }),
});

export const LoginUserBodySchema = t.Pick(userLoginBodySchema, [
  "user_username",
  "user_password",
]);

export const userLoginBody = t.Object({
  user_username: t.String(),
  user_password: t.String(),
});

export type LoginUserBodyType = typeof LoginUserBodySchema.static;

// ----------------------------- Body Model for SIGNUP ROUTE 💪  -----------------------------
const userSignupBodySchema = createInsertSchema(usersTable.users, {
  user_name: (schema) => t.String({ ...schema, minLength: 1, maxLength: 50 }),
  user_surname: (schema) =>
    t.String({ ...schema, minLength: 1, maxLength: 50 }),
  user_username: (schema) =>
    t.String({ ...schema, minLength: 3, maxLength: 50 }),
  user_password: (schema) =>
    t.String({ ...schema, minLength: 6, maxLength: 50 }),
  user_department: () =>
    t.Union([
      t.Literal("สำนักปลัด"),
      t.Literal("สาธารณสุข"),
      t.Literal("กองคลัง"),
      t.Literal("งานป้องกันภัย"),
    ]),
});

export const SignupUserBodySchema = t.Pick(userSignupBodySchema, [
  "user_name",
  "user_surname",
  "user_username",
  "user_password",
  "user_department",
]);

export type SignupUserBodyType = typeof SignupUserBodySchema.static;

// ----------------------------- Body Model for UPDATE ROUTE 💪 -----------------------------
const userUpdateBodySchema = createInsertSchema(usersTable.users, {
  user_name: (schema) => t.String({ ...schema, minLength: 1, maxLength: 50 }),
  user_surname: (schema) =>
    t.String({ ...schema, minLength: 1, maxLength: 50 }),
  user_username: (schema) =>
    t.String({ ...schema, minLength: 3, maxLength: 50 }),
  user_department: () =>
    t.Union([
      t.Literal("สำนักปลัด"),
      t.Literal("สาธารณสุข"),
      t.Literal("กองคลัง"),
      t.Literal("งานป้องกันภัย"),
    ]),
  user_image: () =>
    t.Nullable(
      t.File({
        mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
        maxSize: 5 * 1024 * 1024,
      }),
    ),
});

export const UpdateUserBodySchema = t.Partial(
  t.Pick(userUpdateBodySchema, [
    "user_name",
    "user_surname",
    "user_username",
    "user_department",
    "user_image",
  ]),
);

export type UpdateUserBodyType = typeof UpdateUserBodySchema.static;

// ----------------------------- Body Model for SUSPEND ROUTE 💪  -----------------------------
export const userSuspendBodySchema = createInsertSchema(usersTable.users, {
  user_active: (schema) => t.Boolean({ ...schema, default: true }),
});

export const suspendUserBodySchema = t.Pick(userSuspendBodySchema, [
  "user_active",
]);

export type suspendUserBodyType = typeof suspendUserBodySchema.static;
