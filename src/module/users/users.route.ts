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
import {
  postByCategory,
  postCreationTrends,
  postEngagement,
  postOverview,
  usersDeptGraph,
  usersRoleGraph,
  usersSummarize,
} from "../dashboard/dashboard.controller";

export const usersRoute = new Elysia({ prefix: "/api/users" })

  // ----------------------------- Public Routes -----------------------------

  // JWT Plugin for signing and verifying JWT tokens 🔑

  .use(jwtPlugin)
  // --- SIGNUP ROUTE -----------------------------
  /**
   * @route /api/users/signup
   * @description Create a new user account
   * @action public
   */
  .post("/signup", signupUser, {
    body: SignupUserBodySchema,
  })

  // --- LOGIN ROUTE -----------------------------
  /**
   * @route /api/users/login
   * @description Login a user
   * @cookie Stateful access_token cookie
   * @action public
   */
  .post("/login", loginUser, {
    body: LoginUserBodySchema,
  })

  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  .use(authGuard)

  // --- LOGOUT ROUTE -----------------------------
  /**
   * @route /api/users/logout
   * @description Logout a user
   * @action public + authentication
   */
  .post("/logout", logoutUser, {
    cookie: userCookie,
  })

  // ----------------------------- Admin Routes -----------------------------
  .group("/admin", (app) =>
    app
      // Middleware Plugin to authorize user based on their role Admin 🔐
      .use(authorizeRole("Admin"))

      // --- GET ALL USERS ROUTE -----------------------------
      /**
       * @route /api/users/admin
       * @description Get all users
       * @action admin
       */
      .get("/", getAllusers, {
        cookie: userCookie,
      })

      // --- GET USER BY ID ROUTE -----------------------------
      /**
       * @route /api/users/admin/:id
       * @description Get a single user
       * @action public + authentication
       */
      .get("/:id", getUserById, {
        params: paramsUserId,
      })

      // --- GET ALL USERS ROUTE -----------------------------
      /**
       * @route /api/users/admin/suspended
       * @description Suspend a single user
       * @action admin
       */
      .patch("/suspended/:id", suspendUserById, {
        params: paramsUserId,
        body: suspendUserBodySchema,
      })

      // --- DELETE USER ROUTE -----------------------------
      /**
       * @route /api/users/admin/deleted/:id
       * @description Delete a single user
       * @action admin
       */
      .delete("/deleted/:id", deleteUser),
  )

  // ----------------------------- User Routes -----------------------------
  .group("/member", (app) =>
    app
      // Middleware Plugin to authorize user based on their role Manager and User 🔐
      .use(authorizeRole("Manager", "User"))

      // --- GET USER BY ID ROUTE -----------------------------
      /**
       * @route /api/users/member/:id
       * @description Get a single user
       * @action public + authentication
       */
      .get("/:id", getUserById, {
        params: paramsUserId,
      })

      // --- UPDATE USER ROUTE -----------------------------
      /**
       * @api [PATCH] /api/users/member/update/:id
       * @description Update a single user by id
       * @action public + authentication
       */
      .patch("/update/:id", updateUser, {
        params: paramsUserId,
        cookie: userCookie,
        body: UpdateUserBodySchema,
      }),
  )

  // ----------------------------- Manager Routes -----------------------------
  .group("/dashboard", (app) =>
    app
      // Middleware Plugin to authorize user based on their role Manager 🔐
      .use(authorizeRole("Manager"))

      // --- GET USERS SUMMARIZE ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/users-summarize
       * @description Get all users, status, active and suspended in card for dashboard
       * @action Manager
       */
      .get("/users-summarize", usersSummarize)

      // --- GET USERS ROLE GRAPH ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/users-by-role
       * @description Get all users role data in graph for dashboard
       * @action Manager
       */
      .get("/users-by-role", usersRoleGraph)

      // --- GET USERS DEPARTMENT GRAP ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/users-by-dept
       * @description Get all users department data in graph for dashboard
       * @action Manager
       */
      .get("/users-by-dept", usersDeptGraph)

      // --- GET POST OVERVIEW ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-overview
       * @description Get all post data overview for dashboard
       * @action Manager
       */
      .get("/post-overview", postOverview)

      // --- GET POST BY CATEGORY ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-by-cate
       * @description Get all post data by category for dashboard
       * @action Manager
       */
      .get("/post-by-cate", postByCategory)

      // --- GET POST CREATION TRENDS ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-cate-trends
       * @description Get all post fo according month for dashboard
       * @action Manager
       */
      .get("/post-cate-trends", postCreationTrends)

      // --- GET POST CREATION TRENDS ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-engagement
       * @description Get all count like, dislike, comment for dashboard
       * @action Manager
       */
      .get("/post-engagement", postEngagement),
  );
