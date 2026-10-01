import { Elysia, t } from "elysia";
import {
  signupUser,
  loginUser,
  getAllusers,
  getUserById,
  logoutUser,
  updateUser,
  deleteUser,
  authenticateUser,
} from "./users.controller";
import { jwtPlugin } from "../../../middleware/jwtplugin";

export const usersRoute = new Elysia({ prefix: "/api/users" })

  // waiting for fix validation all route 🏗
  /**
   * waiting to implement route
   * @route SUSPEND USER ROUTE
   */

  .use(jwtPlugin)

  // ----------------------------- SIGNUP ROUTE -----------------------------
  /**
   * @route /api/users/signup
   * @description Create a new user account
   * @action public
   */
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

  // ----------------------------- LOGIN ROUTE -----------------------------
  /**
   * @route /api/users/login
   * @description Login a user
   * @cookie Stateful access_token cookie
   * @action public
   */
  .post("/login", loginUser as any, {
    body: t.Object({
      user_username: t.String(),
      user_password: t.String(),
    }),
  })

  // Middleware to authenticate user for protected routes
  .guard({
    beforeHandle: authenticateUser,
  })

  // ----------------------------- GET ALL USERS ROUTE -----------------------------
  /**
   * @route /api/users
   * @description Get all users
   * @action admin
   */
  .get("/", getAllusers)

  // ----------------------------- GET USER BY ID ROUTE -----------------------------
  /**
   * @route /api/users/:id
   * @description Get a single user
   * @action public + authentication
   */
  .get("/:id", getUserById)

  // ----------------------------- UPDATE USER ROUTE -----------------------------
  /**
   * @api [PATCH] /api/users/update/:id
   * @description Update a single user by id
   * @action public + authentication
   */
  .patch("/update/:id", updateUser, {
    params: t.Object({
      id: t.String(),
    }),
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

  // ----------------------------- LOGOUT ROUTE -----------------------------
  /**
   * @route /api/users/logout
   * @description Logout a user
   * @action public + authentication
   */
  .post("/logout", logoutUser)

  // ----------------------------- DELETE USER ROUTE -----------------------------
  /**
   * @route /api/users/deleted/:id
   * @description Delete a single user
   * @action admin
   */
  .delete("/deleted/:id", deleteUser);
