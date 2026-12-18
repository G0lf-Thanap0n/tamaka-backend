import type { NewComment } from "../../../db/schema/queries/comment.query";
import {
  getAllCommentsQuery,
  getAllCommentsAdminQuery,
  createCommentQuery,
  updateCommentQuery,
  suspendCommentQuery,
  deleteCommentQuery,
} from "../../../db/schema/queries/comment.query";

export const getAllCommentsService = async (
  post_id: string,
  cursor?: { created_at: Date; comment_id: string },
  limit = 10,
) => {
  return await getAllCommentsQuery(post_id, cursor, limit);
};

export const getAllCommentsAdminService = async (
  post_id: string,
  cursor?: { created_at: Date; comment_id: string },
  limit = 10,
) => {
  return await getAllCommentsAdminQuery(post_id, cursor, limit);
};

export const createCommentService = async (data: NewComment) => {
  return await createCommentQuery(data);
};

export const updateCommentService = async (
  comment_id: string,
  user_id: string,
  data: { comment_content?: string },
) => {
  return await updateCommentQuery(comment_id, user_id, data);
};

export const suspendCommentService = async (
  comment_id: string,
  user_id: string,
  comment_active: boolean,
) => {
  return await suspendCommentQuery(comment_id, user_id, comment_active);
};

export const deleteCommentService = async (comment_id: string) => {
  return await deleteCommentQuery(comment_id);
};
