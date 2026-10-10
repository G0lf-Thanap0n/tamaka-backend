import {
  getAllPosts,
  suspendPostById,
  deletePostById,
} from "../../../db/schema/queries/posts.query";

export const getAllPostsService = async (
  cursor?: {
    created_at: Date;
    post_id: string;
  },
  limit = 10,
) => {
  return await getAllPosts(cursor, limit);
};

export const suspendPostService = async (post_id: string) => {
  return await suspendPostById(post_id);
};

export const deletePostService = async (post_id: string) => {
  return await deletePostById(post_id);
};
