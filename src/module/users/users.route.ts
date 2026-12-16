import Elysia from "elysia";
import {
  signupUser,
  loginUser,
  refreshUser,
  getAllusers,
  getUserById,
  getCurrentUser,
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
  usersListQuerySchema,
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
import {
  authErrors,
  errorResponse,
  jsonResponse,
  publicRoute,
  ref,
  secured,
  serverError,
  setCookieHeader,
} from "../../openapi/helpers";

export const usersRoute = new Elysia({
  prefix: "/api/users",
  tags: ["Users"],
})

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
    cookie: userCookie,
    detail: {
      ...publicRoute,
      tags: ["Auth"],
      summary: "Create a new user account",
      description:
        "Registers a new user, hashes the password, sets the httpOnly `access_token` and `refresh_token` cookies and returns a JWT access token.",
      responses: {
        201: {
          ...jsonResponse("User created successfully", ref("SignupResponse")),
          headers: {
            "Set-Cookie": setCookieHeader(
              "Sets the httpOnly `access_token` and `refresh_token` cookies.",
            ),
          },
        },
        400: errorResponse("User creation failed"),
        409: errorResponse("Username already exists"),
        ...serverError,
      },
    },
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
    detail: {
      ...publicRoute,
      tags: ["Auth"],
      summary: "Log in",
      description:
        "Verifies credentials, sets the httpOnly `access_token` and `refresh_token` cookies and returns a JWT access token.",
      responses: {
        200: {
          ...jsonResponse("Login successful", ref("LoginResponse")),
          headers: {
            "Set-Cookie": setCookieHeader(
              "Sets the httpOnly `access_token` (15 minutes) and `refresh_token` (7 days) cookies.",
            ),
          },
        },
        401: errorResponse("Invalid username or password"),
        ...serverError,
      },
    },
  })

  // --- REFRESH TOKEN ROUTE -----------------------------
  /**
   * @route /api/users/refresh
   * @description Rotate the refresh token and issue a new access token
   * @action refresh cookie
   */
  .post("/refresh", refreshUser, {
    cookie: userCookie,
    detail: {
      security: [{ refreshCookieAuth: [] }],
      tags: ["Auth"],
      summary: "Refresh the session",
      description:
        "Rotates the httpOnly `refresh_token` cookie, revokes the previous token and issues a new 15-minute `access_token`. A reused refresh token revokes the whole session.",
      responses: {
        200: {
          ...jsonResponse(
            "Token refreshed successfully",
            ref("RefreshResponse"),
          ),
          headers: {
            "Set-Cookie": setCookieHeader(
              "Sets a new httpOnly `access_token` and rotates the `refresh_token` cookie.",
            ),
          },
        },
        401: errorResponse(
          "Unauthorized: missing, invalid, expired or reused refresh token",
        ),
        403: errorResponse("Forbidden: user account is inactive"),
        ...serverError,
      },
    },
  })

  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  .use(authGuard)

  // --- GET CURRENT USER ROUTE -----------------------------
  /**
   * @route /api/users/me
   * @description Get the current authenticated user
   * @action public + authentication
   */
  .get("/me", getCurrentUser, {
    cookie: userCookie,
    detail: {
      ...secured,
      tags: ["Auth"],
      summary: "Get the current authenticated user",
      description:
        "Returns the authenticated user's profile (snake_case profile fields) resolved from the httpOnly `access_token` cookie.",
      responses: {
        200: jsonResponse(
          "Current user retrieved successfully",
          ref("CurrentSessionResponse"),
        ),
        404: errorResponse("User not found"),
        ...authErrors,
      },
    },
  })

  // --- LOGOUT ROUTE -----------------------------
  /**
   * @route /api/users/logout
   * @description Logout a user
   * @action public + authentication
   */
  .post("/logout", logoutUser, {
    cookie: userCookie,
    detail: {
      ...secured,
      tags: ["Auth"],
      summary: "Log out",
      description:
        "Revokes the current refresh-token session, marks the user offline and clears the `access_token` and `refresh_token` cookies.",
      responses: {
        200: {
          ...jsonResponse("Logout successful", ref("SuccessMessage")),
          headers: {
            "Set-Cookie": setCookieHeader(
              "Clears the httpOnly `access_token` and `refresh_token` cookies.",
            ),
          },
        },
        ...authErrors,
        ...serverError,
      },
    },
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
        query: usersListQuerySchema,
        detail: {
          ...secured,
          summary: "List all users",
          description:
            "Returns a paginated list of all users. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "Users retrieved successfully",
              ref("UsersListResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET USER BY ID ROUTE -----------------------------
      /**
       * @route /api/users/admin/:id
       * @description Get a single user
       * @action public + authentication
       */
      .get("/:id", getUserById, {
        params: paramsUserId,
        detail: {
          ...secured,
          summary: "Get a user by id",
          description: "Returns a single user by id. Requires the Admin role.",
          responses: {
            200: jsonResponse("User found successfully", ref("UserResponse")),
            404: errorResponse("User not found"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET ALL USERS ROUTE -----------------------------
      /**
       * @route /api/users/admin/suspended/:id
       * @description Suspend a single user
       * @action admin
       */
      .patch("/suspended/:id", suspendUserById, {
        params: paramsUserId,
        body: suspendUserBodySchema,
        detail: {
          ...secured,
          summary: "Activate or suspend a user",
          description:
            "Sets `user_active` to true or false. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "User status updated successfully",
              ref("SuspendUserResponse"),
            ),
            404: errorResponse("User not found"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- DELETE USER ROUTE -----------------------------
      /**
       * @route /api/users/admin/deleted/:id
       * @description Delete a single user
       * @action admin
       */
      .delete("/deleted/:id", deleteUser, {
        detail: {
          ...secured,
          summary: "Delete a user",
          description: "Permanently deletes a user. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "User deleted successfully",
              ref("DeleteUserResponse"),
            ),
            404: errorResponse("User not found"),
            ...authErrors,
            ...serverError,
          },
        },
      }),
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
        detail: {
          ...secured,
          summary: "Get a user profile",
          description:
            "Returns a single user profile. Requires the Manager or User role.",
          responses: {
            200: jsonResponse("User found successfully", ref("UserResponse")),
            404: errorResponse("User not found"),
            ...authErrors,
            ...serverError,
          },
        },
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
        detail: {
          ...secured,
          summary: "Update a user profile",
          description:
            "Updates the authenticated user's profile. Supports `multipart/form-data` with an optional profile image. Users may only update their own profile; Admins may update any profile.",
          responses: {
            200: jsonResponse(
              "User updated successfully",
              ref("UpdateUserResponse"),
            ),
            400: errorResponse("Username already exists"),
            404: errorResponse("User not found"),
            ...authErrors,
            ...serverError,
          },
        },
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
      .get("/users-summarize", usersSummarize, {
        detail: {
          ...secured,
          tags: ["Dashboard"],
          summary: "User summary cards",
          description:
            "Returns total, active, online and suspended user counts for the dashboard cards.",
          responses: {
            200: jsonResponse(
              "User summary retrieved successfully",
              ref("UserSummaryResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET USERS ROLE GRAPH ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/users-by-role
       * @description Get all users role data in graph for dashboard
       * @action Manager
       */
      .get("/users-by-role", usersRoleGraph, {
        detail: {
          ...secured,
          tags: ["Dashboard"],
          summary: "Users grouped by role",
          description:
            "Returns the number of users for each role (User, Manager, Admin).",
          responses: {
            200: jsonResponse(
              "User role summary retrieved successfully",
              ref("UserRoleGraphResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET USERS DEPARTMENT GRAP ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/users-by-dept
       * @description Get all users department data in graph for dashboard
       * @action Manager
       */
      .get("/users-by-dept", usersDeptGraph, {
        detail: {
          ...secured,
          tags: ["Dashboard"],
          summary: "Users grouped by department",
          description: "Returns the number of users for each department.",
          responses: {
            200: jsonResponse(
              "User department summary retrieved successfully",
              ref("UserDeptGraphResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET POST OVERVIEW ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-overview
       * @description Get all post data overview for dashboard
       * @action Manager
       */
      .get("/post-overview", postOverview, {
        detail: {
          ...secured,
          tags: ["Dashboard"],
          summary: "Post overview",
          description:
            "Returns total posts and the number of posts created this month.",
          responses: {
            200: jsonResponse(
              "Post overview retrieved successfully",
              ref("PostOverviewResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET POST BY CATEGORY ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-by-cate
       * @description Get all post data by category for dashboard
       * @action Manager
       */
      .get("/post-by-cate", postByCategory, {
        detail: {
          ...secured,
          tags: ["Dashboard"],
          summary: "Posts grouped by category",
          description:
            "Returns the number of posts in each category for the dashboard chart.",
          responses: {
            200: jsonResponse(
              "Post by category retrieved successfully",
              ref("PostByCategoryResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET POST CREATION TRENDS ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-cate-trends
       * @description Get all post fo according month for dashboard
       * @action Manager
       */
      .get("/post-cate-trends", postCreationTrends, {
        detail: {
          ...secured,
          tags: ["Dashboard"],
          summary: "Post creation trends",
          description:
            "Returns the number of posts created per month for the last 12 months.",
          responses: {
            200: jsonResponse(
              "Post creation trend retrieved successfully",
              ref("PostCreationTrendResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- GET POST CREATION TRENDS ROUTE -----------------------------
      /**
       * @route /api/users/dashboard/post-engagement
       * @description Get all count like, dislike, comment for dashboard
       * @action Manager
       */
      .get("/post-engagement", postEngagement, {
        detail: {
          ...secured,
          tags: ["Dashboard"],
          summary: "Post engagement",
          description:
            "Returns the total number of likes, dislikes and comments.",
          responses: {
            200: jsonResponse(
              "Post engagement retrieved successfully",
              ref("PostEngagementResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      }),
  );
