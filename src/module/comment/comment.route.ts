import Elysia from "elysia";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authGuard,  } from "../../../middleware/authuser";
import { authorizeRole } from "../../../middleware/authrole";
import {
    createComment,
    getAllComments,
    updateComment,
    suspendComment,
    deleteComment
} from "./comment.controller";
import {
    paramsCommentId,
    createCommentBodySchema,
    updateCommentBodySchema,
    suspendCommentBodySchema
} from "./comment.model";

const commentRoute = new Elysia ({prefix: "/api/comments"})

  // ----------------------------- Public Routes -----------------------------

  // JWT Plugin for signing and verifying JWT tokens 🔑
  // Middleware Plugin to authenticate user and check active status for suspended 🔐
    .use(jwtPlugin)
    .use(authGuard)

    // --- GET ALL COMMENTS ROUTE -----------------------------
    /**
     * @route /api/comments
     * @description Get all comments
     * @action Public + authentication
     */
    .get("/", getAllComments)

  // ----------------------------- Admin Routes -----------------------------

  .group("/admin", (app) =>
      app
        // Middleware Plugin to authenticate user and check active status for suspended 🔐
        .use(authorizeRole("Admin"))

        // --- DELETE COMMENTS BY ID ROUTE -----------------------------
        /**
         * @route /api/comments/admin/deleted/:id
         * @description Delete a single comments by id
         * @action admin
         */
        .delete("deleted/:id", deleteComment)
    )

  // ----------------------------- User Routes -----------------------------

  .group("/member", (app) =>
      app
        // Middleware Plugin to authenticate user and check active status for suspended 🔐
        .use(authorizeRole("Manager", "User"))

        // --- CREATE COMMENTS ROUTE -----------------------------
        /**
         * @route /api/comments/member/create
         * @description Create a new comments by post_id
         * @action User, Manager
         */
        .post("/create/:id", createComment, {
            params: paramsCommentId,
            body: createCommentBodySchema
        })

        // ---- UPDATE COMMENTS ROUTE -----------------------------
            /**
         * @route /api/comments/member/update/:id
         * @description Update a single existing comments
         * @action User, Manager
         */
        .patch("update/:id", updateComment, {
            params: paramsCommentId,
            body: updateCommentBodySchema
        })

        // ---- SUSPEND COMMENTS BY ID ROUTE -----------------------------
        /**
         * @route /api/comments/member/suspend/:id
         * @description Soft delete a single comments by id
         * @action User, Manager
         */
        .patch("suspend/:id", suspendComment, {
            params: paramsCommentId,
            body: suspendCommentBodySchema
        })
    )


    


