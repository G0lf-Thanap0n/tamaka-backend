import { Elysia } from "elysia";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authorizeRole } from "../../../middleware/authrole";
import { authGuard } from "../../../middleware/authuser";
import {
  createPost,
  deletePostById,
  getAllPosts,
  getPostById,
  getAllPostsAdmin,
  suspendPostById,
  updatePost,
} from "./posts.controller";
import {
  paramsPostId,
  postGetAllBodySchema,
  createPostBodySchema,
  updatePostBodySchema,
  suspendPostBodySchema,
} from "./posts.model";

export const postsRoute = new Elysia({ prefix: "/api/posts" })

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
    query: postGetAllBodySchema,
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
      .get("/", getAllPostsAdmin)

      // --- DELETE POST BY ID ROUTE -----------------------------
      /**
       * @route /api/posts/admin/deleted/:id
       * @description Delete a single posts by id
       * @action Admin
       */
      .delete("deleted/:id", deletePostById, {
        params: paramsPostId,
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
      .get("/", getAllPosts)

      // --- CREATE POST ROUTE -----------------------------
      /**
       * @route /api/posts/member/create
       * @description Create a new post
       * @action User, Manager
       */
      .post("/create", createPost, {
        body: createPostBodySchema,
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
      }),
  );
