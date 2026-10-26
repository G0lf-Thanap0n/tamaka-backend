import { NewPost } from "../../../db/schema/queries/posts.query";
import {
  getAllPostsQuery,
  getAllPostsAdminQuery,
  findPostByIdQuery,
  createPostQuery,
  updatePostQuery,
  suspendPostByIdQuery,
  deletePostByIdQuery,
} from "../../../db/schema/queries/posts.query";

// ----------------------------- PostAlreadyExistsError -----------------------------

// --- getAllPostsService service ----------------
export const getAllPostsService = async (
  cursor?: {
    created_at: Date;
    post_id: string;
  },
  limit = 10,
) => {
  return await getAllPostsQuery(cursor, limit);
};

// --- getAllPostsService service ----------------
export const getAllPostsAdminService = async (
  cursor?: {
    created_at: Date;
    post_id: string;
  },
  limit = 10,
) => {
  return await getAllPostsAdminQuery(cursor, limit);
};

// --- getPostByIdService service ----------------
export const getPostByIdService = async (post_id: string) => {
  return await findPostByIdQuery(post_id);
};

// --- createPostService service ----------------
export const createPostService = async (data: NewPost) => {
  return await createPostQuery(data);
};

// --- updatePostService service ----------------
export const updatePostService = async (
  user_id: string,
  post_id: string,
  data: { post_title?: string; post_description?: string },
) => {
  return await updatePostQuery(user_id, post_id, data);
};

// --- suspendPostService service ----------------
export const suspendPostService = async (
  post_id: string,
  post_active: boolean,
) => {
  return await suspendPostByIdQuery(post_id, post_active);
};

// --- deletePostService service ----------------
export const deletePostService = async (post_id: string) => {
  return await deletePostByIdQuery(post_id);
};
