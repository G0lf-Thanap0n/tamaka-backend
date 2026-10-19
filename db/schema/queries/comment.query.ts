import { db } from "../../index";
import { comments } from "../../schema/comments.schema";
import { and, eq, InferInsertModel } from "drizzle-orm";

export type NewComment = InferInsertModel<typeof comments>;

// ---------------- getAllComments query ----------------
/**
 * @controller getAllComments
 * @service getAllCommentsService
 * @description get all comments data ascending by created_at and comment_id for cursor-based pagination
 */
export const getAllCommentsQuery = async () => {}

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
export const updateCommentQuery = async (comment_id: string, data: { comment_content?: string }) => {

  const [updateComment] = await db
    .update(comments)
    .set({ ...data, updated_at: new Date() })
    .where(eq(comments.comment_id, comment_id))
    .returning({
      comment_id: comments.comment_id,
      comment_content: comments.comment_content,
      updated_at: comments.updated_at,
    });

  return updateComment;
}

// ---------------- suspendCommentById query ----------------
/**
 * @controller suspendCommentById
 * @service suspendCommentService
 * @description suspend comment by comment id
 */
export const suspendCommentQuery = async (comment_id: string, user_id: string, comment_active: boolean) => {

  const [comment] = await db
    .update(comments)
    .set({ comment_active })
    .where(and(
        eq(comments.comment_id, comment_id)
        ,eq(comments.user_id, user_id)
    ))
    .returning({
      comment_id: comments.comment_id,
      comment_content: comments.comment_content,
      comment_active: comments.comment_active,
    });

  return comment;
}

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