import type { AuthContext } from "../../../middleware/authuser";
import {
  getAllCommentsService,
  getAllCommentsAdminService,
  createCommentService,
  updateCommentService,
  suspendCommentService,
  deleteCommentService,
} from "./comment.service";
import type {
  createCommentBodyType,
  updateCommentBodyType,
  suspendCommentBodyType,
} from "./comment.model";

// ----------------------------- CREATE COMMENTS ROUTE -----------------------------
/**
 * @route [POST] /api/comments/create
 * @description Create a new comments
 * @action User, Manager
 */
export const createComment = async ({
  set,
  params,
  user,
  body,
}: AuthContext & { body: createCommentBodyType }) => {
  try {
    // validate body by validation body model in route

    // validate params by validation params model in route

    const comment = await createCommentService({
      user_id: user.user_id,
      post_id: params.id,
      comment_content: body.comment_content,
    });

    if (!comment) {
      set.status = 500;
      return { error: "comment creation failed" };
    }

    set.status = 201;
    return {
      success: true,
      message: "comment created successfully",
      data: comment,
    };
  } catch (err) {
    console.error("Error during create comment:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- GET ALL COMMENTS ROUTE  -----------------------------
/**
 * @route [GET] /api/comments/posts/:id
 * @description Get all comments data except suspended comments in post by post id
 * @action User,Manager
 */
export const getAllComments = async ({ set, query, params }: AuthContext) => {
  try {
    const { id: post_id } = params;

    // default limit is 10
    const limit = Number(query.limit ?? 10);

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      set.status = 400;
      return { error: "Limit must be between 1 and 50" };
    }

    let cursor: { created_at: Date; comment_id: string } | undefined;

    if (query.cursor) {
      let decodedCursor: unknown;

      try {
        decodedCursor = JSON.parse(atob(query.cursor));
      } catch {
        set.status = 400;
        return { error: "Invalid cursor format" };
      }

      if (
        typeof decodedCursor !== "object" ||
        decodedCursor === null ||
        !("created_at" in decodedCursor) ||
        !("comment_id" in decodedCursor) ||
        typeof decodedCursor.created_at !== "string" ||
        typeof decodedCursor.comment_id !== "string" ||
        !Number.isFinite(Date.parse(decodedCursor.created_at)) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          decodedCursor.comment_id,
        )
      ) {
        set.status = 400;
        return { error: "Invalid cursor values" };
      }

      cursor = {
        created_at: new Date(decodedCursor.created_at),
        comment_id: decodedCursor.comment_id,
      };
    }

    const result = await getAllCommentsService(post_id, cursor, limit);

    const nextCursor = result.nextCursor
      ? btoa(
          JSON.stringify({
            created_at: result.nextCursor.created_at.toISOString(),
            comment_id: result.nextCursor.comment_id,
          }),
        )
      : null;

    set.status = 200;

    return {
      success: true,
      message: "Get all comments successfully",
      data: result.data,
      pagination: {
        limit,
        hasNextPage: result.hasNextPage,
        nextCursor,
      },
    };
  } catch (err) {
    console.error("Error during get all comments:", err);
    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- GET ALL COMMENTS ADMIN ROUTE  -----------------------------
/**
 * @route [GET] /api/comments/posts/:id/admin
 * @description Get all comments in post by post id
 * @action Admin
 */
export const getAllCommentsAdmin = async ({
  set,
  query,
  params,
}: AuthContext) => {
  try {
    const { id: post_id } = params;

    // default limit is 10
    const limit = Number(query.limit ?? 10);

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      set.status = 400;
      return { error: "Limit must be between 1 and 50" };
    }

    let cursor: { created_at: Date; comment_id: string } | undefined;

    if (query.cursor) {
      let decodedCursor: unknown;

      try {
        decodedCursor = JSON.parse(atob(query.cursor));
      } catch {
        set.status = 400;
        return { error: "Invalid cursor format" };
      }

      if (
        typeof decodedCursor !== "object" ||
        decodedCursor === null ||
        !("created_at" in decodedCursor) ||
        !("comment_id" in decodedCursor) ||
        typeof decodedCursor.created_at !== "string" ||
        typeof decodedCursor.comment_id !== "string" ||
        !Number.isFinite(Date.parse(decodedCursor.created_at)) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          decodedCursor.comment_id,
        )
      ) {
        set.status = 400;
        return { error: "Invalid cursor values" };
      }

      cursor = {
        created_at: new Date(decodedCursor.created_at),
        comment_id: decodedCursor.comment_id,
      };
    }

    const result = await getAllCommentsAdminService(post_id, cursor, limit);

    const nextCursor = result.nextCursor
      ? btoa(
          JSON.stringify({
            created_at: result.nextCursor.created_at.toISOString(),
            comment_id: result.nextCursor.comment_id,
          }),
        )
      : null;

    set.status = 200;

    return {
      success: true,
      message: "Get all comments successfully",
      data: result.data,
      pagination: {
        limit,
        hasNextPage: result.hasNextPage,
        nextCursor,
      },
    };
  } catch (err) {
    console.error("Error during get all comments:", err);
    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- UPDATE COMMENTS ROUTE -----------------------------
/**
 * @route [PATCH] /api/comments/update/:id
 * @description Update a single existing comments
 * @action User, Manager
 */
export const updateComment = async ({
  set,
  params,
  body,
  user,
}: AuthContext & { body: updateCommentBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: comment_id } = params;

    // validate body by validation body model in route
    const { comment_content } = body;

    const comment = await updateCommentService(comment_id, user.user_id, {
      comment_content,
    });

    if (!comment) {
      set.status = 404;
      return { error: "Comment not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Comment updated successfully",
      data: comment,
    };
  } catch (err) {
    console.error("Error during update comment by id:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- SUSPEND COMMENTS BY ID ROUTE -----------------------------
/**
 * @route [PATCH] /api/comments/suspend/:id
 * @description Suspend a single comments by id
 * @action User, Manager
 */
export const suspendComment = async ({
  set,
  params,
  user,
  body,
}: AuthContext & { body: suspendCommentBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: comment_id } = params;

    // validate body by validation body model in route
    const { comment_active } = body;

    const comment = await suspendCommentService(
      comment_id,
      user.user_id,
      comment_active,
    );

    if (!comment) {
      set.status = 404;
      return { error: "Comment not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Comment suspended successfully",
      data: comment,
    };
  } catch (err) {
    console.error("Error during suspend comment by id:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- DELETE COMMENTS BY ID ROUTE -----------------------------
/**
 * @route [DELETE] /api/comments/deleted/:id
 * @description Delete a single comments by id
 * @action Admin
 */
export const deleteComment = async ({ set, params }: AuthContext) => {
  try {
    // validate params by validation params model in route
    const { id: comment_id } = params;
    const deletedComment = await deleteCommentService(comment_id);

    if (!deletedComment) {
      set.status = 404;
      return { error: "Comment not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Comment deleted successfully",
      data: deletedComment,
    };
  } catch (err) {
    console.error("Error during delete comment by id:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};
