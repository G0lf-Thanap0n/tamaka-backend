import type { NewPost } from "../../../db/schema/queries/posts.query";
import {
  getMemberFeedQuery,
  getAllPostsQuery,
  getAllPostsAdminQuery,
  findPostByIdQuery,
  createPostQuery,
  attachCategoriesToPostQuery,
  findCategoryIdsQuery,
  updatePostQuery,
  suspendPostByIdQuery,
  deletePostByIdQuery,
} from "../../../db/schema/queries/posts.query";

// ----------------------------- PostAlreadyExistsError -----------------------------
export class InvalidCategoryIdsError extends Error {
  constructor() {
    super("One or more categories were not found");
    this.name = "InvalidCategoryIdsError";
  }
}

export const getMemberFeedService = async (
  user_id: string,
  cursor?: {
    created_at: Date;
    post_id: string;
  },
  limit = 10,
  search?: string,
  authorId?: string,
) => {
  return await getMemberFeedQuery(user_id, cursor, limit, search, authorId);
};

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

// --- attachCategoriesToPostService ----------------
export const attachCategoriesToPostService = async (
  user_id: string,
  post_id: string,
  category_ids: string[],
) => {
  const post = await findPostByIdQuery(post_id);

  if (!post || post.user_id !== user_id) {
    return null;
  }

  const existingCategoryIds = await findCategoryIdsQuery(category_ids);

  if (existingCategoryIds.length !== category_ids.length) {
    throw new InvalidCategoryIdsError();
  }

  await attachCategoriesToPostQuery(post_id, category_ids);

  return { post_id, category_ids };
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
