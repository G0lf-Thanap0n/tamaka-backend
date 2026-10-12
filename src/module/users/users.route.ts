import Elysia from "elysia";
import {
  signupUser,
  loginUser,
  getAllusers,
  getUserById,
  logoutUser,
  updateUser,
  deleteUser,
  suspendUserById,
} from "./users.controller";
import { authGuard } from "../../../middleware/authuser";
import {
  SignupUserBodySchema,
  LoginUserBodySchema,
  UpdateUserBodySchema,
  suspendUserBodySchema,
  userCookie,
  paramsUserId,
} from "./users.model";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authorizeRole } from "../../../middleware/authrole";

export const usersRoute = new Elysia({ prefix: "/api/users" })

  // JWT Plugin for signing and verifying JWT tokens 🔑
  .use(jwtPlugin)

  // ----------------------------- SIGNUP ROUTE -----------------------------
  /**
   * @route /api/users/signup
   * @description Create a new user account
   * @action public
   */
  .post("/signup", signupUser, {
    body: SignupUserBodySchema,
  })

  // ----------------------------- LOGIN ROUTE -----------------------------
  /**
   * @route /api/users/login
   * @description Login a user
   * @cookie Stateful access_token cookie
   * @action public
   */
  .post("/login", loginUser, {
    body: LoginUserBodySchema,
  })

  // ----------------------------- LOGOUT ROUTE -----------------------------
  /**
   * @route /api/users/logout
   * @description Logout a user
   * @action public + authentication
   */
  .post("/logout", logoutUser, {
    cookie: userCookie,
  })

  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  // Middleware Plugin to authorize user based on their role Admin 🔐
  .use(authGuard)

  .group("/admin", (app) =>
    app
      .use(authGuard)
      .use(authorizeRole("Admin")) //waiting to fix👷‍♂️🏗
      // ----------------------------- GET ALL USERS ROUTE -----------------------------
      /**
       * @route /api/users
       * @description Get all users
       * @action admin
       */
      .get("/", getAllusers, {
        cookie: userCookie,
      })

      // ----------------------------- GET USER BY ID ROUTE -----------------------------
      /**
       * @route /api/users/:id
       * @description Get a single user
       * @action public + authentication
       */
      .get("/:id", getUserById, {
        params: paramsUserId,
      })

      // ----------------------------- GET ALL USERS ROUTE -----------------------------
      /**
       * @route /api/users/suspended
       * @description Suspend a single user
       * @action admin
       */
      .patch("/suspended/:id", suspendUserById, {
        body: suspendUserBodySchema,
      })

      // ----------------------------- DELETE USER ROUTE -----------------------------
      /**
       * @route /api/users/deleted/:id
       * @description Delete a single user
       * @action admin
       */
      .delete("/deleted/:id", deleteUser),
  )

  .group("/member", (app) =>
    app
      .use(authGuard)
      // Middleware Plugin to authorize user based on their role 🔐
      .use(authorizeRole("Manager", "User")) // waiting to fix👷‍♂️🏗
      // ----------------------------- GET USER BY ID ROUTE -----------------------------
      /**
       * @route /api/users/:id
       * @description Get a single user
       * @action public + authentication
       */
      .get("/:id", getUserById, {
        params: paramsUserId,
      })

      // ----------------------------- UPDATE USER ROUTE -----------------------------
      /**
       * @api [PATCH] /api/users/update/:id
       * @description Update a single user by id
       * @action public + authentication
       */
      .patch("/update/:id", updateUser, {
        params: paramsUserId,
        cookie: userCookie,
        body: UpdateUserBodySchema,
      }),
  );
