import { Elysia } from "elysia";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authorizeRole } from "../../../middleware/authrole";
import { authGuard } from "../../../middleware/authuser";
import {
  createPost,
  attachCategoriesToPost,
  deletePostById,
  getAllPosts,
  getPostById,
  getAllPostsAdmin,
  suspendPostById,
  updatePost,
} from "./posts.controller";
import {
  paramsPostId,
  createPostBodySchema,
  attachCategoriesBodySchema,
  updatePostBodySchema,
  suspendPostBodySchema,
  postGetAllQuerySchema,
} from "./posts.model";
import {
  authErrors,
  errorResponse,
  jsonResponse,
  ref,
  secured,
  serverError,
} from "../../openapi/helpers";

export const postsRoute = new Elysia({
  prefix: "/api/posts",
  tags: ["Posts"],
})

  // ----------------------------- Public Routes -----------------------------

  // JWT Plugin for signing and verifying JWT tokens 🔑
  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  .use(jwtPlugin)
  .use(authGuard)

  // --- GET POST BY ID ROUTE -----------------------------
  /**
   * @route /api/posts/:id
   * @description Get a single posts by id of a single user
   * @action Public + authentication
   */
  .get("/:id", getPostById, {
    params: paramsPostId,
    detail: {
      ...secured,
      summary: "Get a post by id",
      description: "Returns a single post. Requires authentication.",
      responses: {
        200: jsonResponse("Post found successfully", ref("PostResponse")),
        404: errorResponse("Post not found"),
        ...authErrors,
        ...serverError,
      },
    },
  })

  // --- SUSPENDED POSTS BY ID ROUTE -----------------------------
  /**
   * @route /api/posts/suspended/:id
   * @description Suspend a single posts by id for soft delete
   * @action User, Manager
   */
  .patch("/suspended/:id", suspendPostById, {
    params: paramsPostId,
    body: suspendPostBodySchema,
    detail: {
      ...secured,
      summary: "Activate or suspend a post",
      description:
        "Soft-deletes or restores a post by setting `post_active`. Requires authentication.",
      responses: {
        200: jsonResponse(
          "Post status updated successfully",
          ref("SuspendPostResponse"),
        ),
        404: errorResponse("Post not found"),
        ...authErrors,
        ...serverError,
      },
    },
  })

  // ----------------------------- Admin Routes -----------------------------
  .group("/admin", (app) =>
    app
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      // Middleware Plugin to authorize user based on their role Admin 🔐
      .use(authGuard)
      .use(authorizeRole("Admin"))

      // --- GET ALL POST ADMIN ROUTE -----------------------------
      /**
       * @route /api/posts/admin
       * @description Get all posts data except suspended post of a single user
       * @action Admin
       */
      .get("/", getAllPostsAdmin, {
        query: postGetAllQuerySchema,
        detail: {
          ...secured,
          summary: "List all posts (admin)",
          description:
            "Returns a cursor-paginated list of all posts, including suspended ones. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "Posts retrieved successfully",
              ref("MemberPostsListResponse"),
            ),
            400: errorResponse("Invalid limit or cursor"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- DELETE POST BY ID ROUTE -----------------------------
      /**
       * @route /api/posts/admin/deleted/:id
       * @description Delete a single posts by id
       * @action Admin
       */
      .delete("deleted/:id", deletePostById, {
        params: paramsPostId,
        detail: {
          ...secured,
          summary: "Delete a post",
          description:
            "Permanently deletes a post by id. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "Post deleted successfully",
              ref("DeletePostResponse"),
            ),
            404: errorResponse("Post not found"),
            ...authErrors,
            ...serverError,
          },
        },
      }),
  )

  // ----------------------------- User Routes -----------------------------
  .group("/member", (app) =>
    app
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      // Middleware Plugin to authorize user based on their role 🔐
      .use(authGuard)
      .use(authorizeRole("Manager", "User"))

      // --- GET ALL POST ROUTE -----------------------------
      /**
       * @route /api/posts
       * @description Get all posts of a single user
       * @action User, Manager
       */
      .get("/", getAllPosts, {
        query: postGetAllQuerySchema,
        detail: {
          ...secured,
          summary: "List active posts",
          description:
            "Returns a cursor-paginated list of active posts. Pass `author_id` to list only the posts created by that user. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Posts retrieved successfully",
              ref("PostsListResponse"),
            ),
            400: errorResponse("Invalid limit or cursor"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- CREATE POST ROUTE -----------------------------
      /**
       * @route /api/posts/member/create
       * @description Create a new post
       * @action User, Manager
       */
      .post("/create", createPost, {
        body: createPostBodySchema,
        detail: {
          ...secured,
          summary: "Create a post",
          description:
            "Creates a new post authored by the authenticated user. Requires the Manager or User role.",
          responses: {
            201: jsonResponse(
              "Post created successfully",
              ref("CreatePostResponse"),
            ),
            400: errorResponse("Post creation failed"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- ATTACH CATEGORIES TO POST ROUTE -----------------------------
      /**
       * @route /api/posts/member/:id/categories
       * @description Attach existing categories to a post
       * @action User, Manager
       */
      .post("/:id/categories", attachCategoriesToPost, {
        params: paramsPostId,
        body: attachCategoriesBodySchema,
        detail: {
          ...secured,
          summary: "Attach categories to a post",
          description:
            "Attaches existing categories to a post owned by the authenticated user. Repeating an attachment is safe.",
          responses: {
            200: jsonResponse(
              "Categories attached to post successfully",
              ref("AttachCategoriesToPostResponse"),
            ),
            400: errorResponse("One or more categories were not found"),
            404: errorResponse("Post not found"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- UPDATE POST ROUTE -----------------------------
      /**
       * @route /api/posts/member/update/:id
       * @description Update a single existing post
       * @action User, Manager
       */
      .patch("/update/:id", updatePost, {
        params: paramsPostId,
        body: updatePostBodySchema,
        detail: {
          ...secured,
          summary: "Update a post",
          description:
            "Updates a post owned by the authenticated user. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Post updated successfully",
              ref("UpdatePostResponse"),
            ),
            404: errorResponse("Post not found"),
            ...authErrors,
            ...serverError,
          },
        },
      }),
  );
