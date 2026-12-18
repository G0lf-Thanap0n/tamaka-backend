import { db } from "../../index";
import { comments } from "../../schema/comments.schema";
import { and, desc, eq, lt, or } from "drizzle-orm";
import type { InferInsertModel } from "drizzle-orm";

export type NewComment = InferInsertModel<typeof comments>;

// ---------------- getAllComments query ----------------
/**
 * @controller getAllComments
 * @service getAllCommentsService
 * @description get all comments data ascending by created_at and comment_id for cursor-based pagination
 */
export const getAllCommentsQuery = async (
  post_id: string,
  cursor?: {
    created_at: Date;
    comment_id: string;
  },
  limit = 10,
) => {
  const cursorCondition = cursor
    ? or(
        lt(comments.created_at, cursor.created_at),
        and(
          eq(comments.created_at, cursor.created_at),
          lt(comments.comment_id, cursor.comment_id),
        ),
      )
    : undefined;

  const rows = await db
    .select()
    .from(comments)
    .where(
      cursorCondition
        ? and(
            eq(comments.post_id, post_id),
            eq(comments.comment_active, true),
            cursorCondition,
          )
        : and(eq(comments.post_id, post_id), eq(comments.comment_active, true)),
    )
    .orderBy(desc(comments.created_at), desc(comments.comment_id))
    .limit(limit + 1);

  const hasNextPage = rows.length > limit;
  const data = hasNextPage ? rows.slice(0, limit) : rows;

  return {
    data,
    hasNextPage,
    nextCursor:
      hasNextPage && data.length > 0
        ? {
            created_at: data[data.length - 1].created_at,
            comment_id: data[data.length - 1].comment_id,
          }
        : null,
  };
};

// ---------------- getAllCommentsAdmin query ----------------
/**
 * @controller getAllCommentsAdmin
 * @service getAllCommentsAdminService
 * @description get all comments suspended data ascending by created_at and comment_id for cursor-based pagination
 */
export const getAllCommentsAdminQuery = async (
  post_id: string,
  cursor?: {
    created_at: Date;
    comment_id: string;
  },
  limit = 10,
) => {
  const cursorCondition = cursor
    ? or(
        lt(comments.created_at, cursor.created_at),
        and(
          eq(comments.created_at, cursor.created_at),
          lt(comments.comment_id, cursor.comment_id),
        ),
      )
    : undefined;

  const rows = await db
    .select()
    .from(comments)
    .where(
      cursorCondition
        ? and(eq(comments.post_id, post_id), cursorCondition)
        : cursorCondition,
    )
    .orderBy(desc(comments.created_at), desc(comments.comment_id))
    .limit(limit + 1);

  const hasNextPage = rows.length > limit;
  const data = hasNextPage ? rows.slice(0, limit) : rows;

  return {
    data,
    hasNextPage,
    nextCursor:
      hasNextPage && data.length > 0
        ? {
            created_at: data[data.length - 1].created_at,
            comment_id: data[data.length - 1].comment_id,
          }
        : null,
  };
};

// ---------------- createComment query ----------------
/**
 * @controller createComment
 * @service createCommentService
 * @description create a new comment data
 */
export const createCommentQuery = async (data: NewComment) => {
  const [comment] = await db.insert(comments).values(data).returning();

  return comment;
};

// ---------------- updateComment query ----------------
/**
 * @controller createComment
 * @service updateCommentService
 * @description create a new comment data
 */
export const updateCommentQuery = async (
  comment_id: string,
  user_id: string,
  data: { comment_content?: string },
) => {
  const [updateComment] = await db
    .update(comments)
    .set({ ...data, updated_at: new Date() })
    .where(
      and(eq(comments.comment_id, comment_id), eq(comments.user_id, user_id)),
    )
    .returning({
      comment_id: comments.comment_id,
      comment_content: comments.comment_content,
      updated_at: comments.updated_at,
    });

  return updateComment;
};

// ---------------- suspendCommentById query ----------------
/**
 * @controller suspendCommentById
 * @service suspendCommentService
 * @description suspend comment by comment id
 */
export const suspendCommentQuery = async (
  comment_id: string,
  user_id: string,
  comment_active: boolean,
) => {
  const [comment] = await db
    .update(comments)
    .set({ comment_active })
    .where(
      and(eq(comments.comment_id, comment_id), eq(comments.user_id, user_id)),
    )
    .returning({
      comment_id: comments.comment_id,
      comment_content: comments.comment_content,
      comment_active: comments.comment_active,
    });

  return comment;
};

// ---------------- deleteCommentById query ----------------
/**
 * @controller deleteCommentById
 * @service deleteCommentService
 * @description delete comment data and related post by comment id
 */
export const deleteCommentQuery = async (comment_id: string) => {
  const [deletedComment] = await db
    .delete(comments)
    .where(eq(comments.comment_id, comment_id))
    .returning();

  return deletedComment ?? null;
};
