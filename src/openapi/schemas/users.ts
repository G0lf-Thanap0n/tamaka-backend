import {
  arrayOf,
  count,
  dateTime,
  nullableString,
  obj,
  ref,
  uuid,
} from "./utils";

export const userSchemas = {
  User: obj(
    {
      user_id: uuid(),
      user_name: { type: "string", maxLength: 50 },
      user_surname: { type: "string", maxLength: 50 },
      user_username: { type: "string", maxLength: 50 },
      user_department: {
        type: "string",
        enum: ["สำนักปลัด", "สาธารณสุข", "กองคลัง", "งานป้องกันภัย"],
      },
      user_role: { type: "string", enum: ["User", "Manager", "Admin"] },
      user_image: nullableString,
      user_status: {
        type: "boolean",
        description: "Whether the user is currently logged in",
      },
      user_active: {
        type: "boolean",
        description: "Whether the user account is active",
      },
      created_at: dateTime(),
      updated_at: dateTime(),
    },
    [
      "user_id",
      "user_name",
      "user_surname",
      "user_username",
      "user_department",
      "user_role",
      "user_status",
      "user_active",
      "created_at",
      "updated_at",
    ],
    "Public user record (password is never exposed)",
  ),

  ProfileUser: obj(
    {
      user_username: { type: "string", maxLength: 50 },
      user_name: { type: "string", maxLength: 50 },
      user_surname: { type: "string", maxLength: 50 },
      user_image: nullableString,
      user_role: { type: "string", enum: ["User", "Manager", "Admin"] },
      user_department: {
        type: "string",
        enum: ["สำนักปลัด", "สาธารณสุข", "กองคลัง", "งานป้องกันภัย"],
      },
      user_active: {
        type: "boolean",
        description: "Whether the user account is active",
      },
    },
    [
      "user_username",
      "user_name",
      "user_surname",
      "user_image",
      "user_role",
      "user_department",
      "user_active",
    ],
    "Authenticated user's profile as returned by the current-user query",
  ),

  AuthUser: obj(
    {
      id: uuid(),
      username: { type: "string" },
      name: { type: "string" },
      surname: { type: "string" },
      image: nullableString,
      role: { type: "string", enum: ["User", "Manager", "Admin"] },
      department: {
        type: "string",
        enum: ["สำนักปลัด", "สาธารณสุข", "กองคลัง", "งานป้องกันภัย"],
      },
      active: { type: "boolean" },
    },
    ["id", "username", "name", "surname", "image", "role", "department", "active"],
  ),

  SignupResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string", example: "user created successfully" },
      token: {
        type: "string",
        description: "Signed JWT access token (15 minutes)",
      },
      user: ref("User"),
    },
    ["success", "message", "token", "user"],
  ),

  LoginResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string", example: "login successful" },
      data: obj({ accessToken: { type: "string" } }, ["accessToken"]),
      user: ref("AuthUser"),
    },
    ["success", "message", "data", "user"],
  ),

  CurrentSessionResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      user: ref("ProfileUser"),
    },
    ["success", "message", "user"],
  ),

  RefreshResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string", example: "Token refreshed successfully" },
      data: obj({ accessToken: { type: "string" } }, ["accessToken"]),
      user: ref("AuthUser"),
    },
    ["success", "message", "data", "user"],
  ),

  UserResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      user: ref("User"),
    },
    ["success", "message", "user"],
  ),

  UsersListResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: arrayOf(ref("User")),
      pagination: ref("OffsetPagination"),
    },
    ["success", "message", "data", "pagination"],
  ),

  UpdatedUser: obj(
    {
      user_id: uuid(),
      user_name: { type: "string" },
      user_surname: { type: "string" },
      user_username: { type: "string" },
      user_department: {
        type: "string",
        enum: ["สำนักปลัด", "สาธารณสุข", "กองคลัง", "งานป้องกันภัย"],
      },
      user_image: nullableString,
      user_role: { type: "string", enum: ["User", "Manager", "Admin"] },
      updated_at: dateTime(),
    },
    [
      "user_id",
      "user_name",
      "user_surname",
      "user_username",
      "user_department",
      "user_role",
      "updated_at",
    ],
  ),

  UpdateUserResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("UpdatedUser"),
    },
    ["success", "message", "data"],
  ),

  SuspendedUser: obj(
    {
      user_id: uuid(),
      user_username: { type: "string" },
      user_active: { type: "boolean" },
    },
    ["user_id", "user_username", "user_active"],
  ),

  SuspendUserResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("SuspendedUser"),
    },
    ["success", "message", "data"],
  ),

  DeleteUserResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: obj({ user_id: uuid() }, ["user_id"]),
    },
    ["success", "message", "data"],
  ),
};
