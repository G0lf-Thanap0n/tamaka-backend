import Elysia from "elysia";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authGuard } from "../../../middleware/authuser";
import { authorizeRole } from "../../../middleware/authrole";
import {
  createComment,
  getAllComments,
  getAllCommentsAdmin,
  updateComment,
  suspendComment,
  deleteComment,
} from "./comment.controller";
import {
  paramsCommentId,
  createCommentBodySchema,
  updateCommentBodySchema,
  suspendCommentBodySchema,
  commentsListQuerySchema,
} from "./comment.model";
import { paramsPostId } from "../posts/posts.model";
import {
  authErrors,
  errorResponse,
  jsonResponse,
  ref,
  secured,
  serverError,
} from "../../openapi/helpers";

export const commentsRoute = new Elysia({
  prefix: "/api/comments",
  tags: ["Comments"],
})

  // JWT Plugin for signing and verifying JWT tokens 🔑
  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  .use(jwtPlugin)
  .use(authGuard)

  // ----------------------------- Admin Routes -----------------------------

  .group("/admin", (app) =>
    app
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      .use(authorizeRole("Admin"))

      // --- GET ALL COMMENTS ROUTE -----------------------------
      /**
       * @route /api/comments/admin/posts/:id
       * @description Get all comments data in post by post id
       * @action admin
       */
      .get("/posts/:id", getAllCommentsAdmin, {
        params: paramsPostId,
        query: commentsListQuerySchema,
        detail: {
          ...secured,
          summary: "List all comments of a post (admin)",
          description:
            "Returns a cursor-paginated list of every comment (including suspended) for a post. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "Comments retrieved successfully",
              ref("CommentsListResponse"),
            ),
            400: errorResponse("Invalid limit or cursor"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- DELETE COMMENTS BY ID ROUTE -----------------------------
      /**
       * @route /api/comments/admin/deleted/:id
       * @description Delete a single comments by id
       * @action admin
       */
      .delete("deleted/:id", deleteComment, {
        detail: {
          ...secured,
          summary: "Delete a comment",
          description:
            "Permanently deletes a comment. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "Comment deleted successfully",
              ref("DeleteCommentResponse"),
            ),
            404: errorResponse("Comment not found"),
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
      .use(authorizeRole("Manager", "User"))

      // --- GET ALL COMMENTS ROUTE -----------------------------
      /**
       * @route /api/comments/member/posts/:id
       * @description Get all comments data except suspended comments in post by post id
       * @action User, Manager
       */
      .get("/posts/:id", getAllComments, {
        params: paramsPostId,
        query: commentsListQuerySchema,
        detail: {
          ...secured,
          summary: "List active comments of a post",
          description:
            "Returns a cursor-paginated list of active comments for a post. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Comments retrieved successfully",
              ref("CommentsListResponse"),
            ),
            400: errorResponse("Invalid limit or cursor"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- CREATE COMMENTS ROUTE -----------------------------
      /**
       * @route /api/comments/member/create/:id
       * @description Create a new comments by post_id
       * @action User, Manager
       */
      .post("/create/:id", createComment, {
        params: paramsCommentId,
        body: createCommentBodySchema,
        detail: {
          ...secured,
          summary: "Create a comment",
          description:
            "Creates a comment on the post identified by `id`. Requires the Manager or User role.",
          responses: {
            201: jsonResponse(
              "Comment created successfully",
              ref("CreateCommentResponse"),
            ),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // ---- UPDATE COMMENTS ROUTE -----------------------------
      /**
       * @route /api/comments/member/update/:id
       * @description Update a single existing comments
       * @action User, Manager
       */
      .patch("update/:id", updateComment, {
        params: paramsCommentId,
        body: updateCommentBodySchema,
        detail: {
          ...secured,
          summary: "Update a comment",
          description:
            "Updates the authenticated user's comment. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Comment updated successfully",
              ref("UpdateCommentResponse"),
            ),
            404: errorResponse("Comment not found"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // ---- SUSPEND COMMENTS BY ID ROUTE -----------------------------
      /**
       * @route /api/comments/member/suspend/:id
       * @description Soft delete a single comments by id
       * @action User, Manager
       */
      .patch("suspend/:id", suspendComment, {
        params: paramsCommentId,
        body: suspendCommentBodySchema,
        detail: {
          ...secured,
          summary: "Activate or suspend a comment",
          description:
            "Soft-deletes or restores the authenticated user's comment by setting `comment_active`. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Comment status updated successfully",
              ref("SuspendCommentResponse"),
            ),
            404: errorResponse("Comment not found"),
            ...authErrors,
            ...serverError,
          },
        },
      }),
  );
