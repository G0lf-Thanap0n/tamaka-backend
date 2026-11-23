import { db } from "../../index";
import { posts } from "../../schema/posts.schema";
import { postCategories } from "../../schema/postcategories.schema";
import { categories } from "../../schema/categories.schema";
import { and, desc, eq, inArray, lt, or, InferInsertModel } from "drizzle-orm";

export type NewPost = InferInsertModel<typeof posts>;

// ---------------- getAllPosts query ----------------
/**
 * @controller getAllPosts
 * @service getAllUsersService
 * @description get all posts data except suspended post and ascending by created_at and post_id for cursor-based pagination
 */
export const getAllPostsQuery = async (
  cursor?: {
    created_at: Date;
    post_id: string;
  },
  limit = 10,
) => {
  const cursorCondition = cursor
    ? or(
        lt(posts.created_at, cursor.created_at),
        and(
          eq(posts.created_at, cursor.created_at),
          lt(posts.post_id, cursor.post_id),
        ),
      )
    : undefined;

  const rows = await db
    .select()
    .from(posts)
    .where(
      cursorCondition
        ? and(eq(posts.post_active, true), cursorCondition)
        : eq(posts.post_active, true),
    )
    .orderBy(desc(posts.created_at), desc(posts.post_id))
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
            post_id: data[data.length - 1].post_id,
          }
        : null,
  };
};

// ---------------- getAllPostsAdmin query ----------------
/**
 * @controller getAllPostsAdmin
 * @service getAllUsersAdminService
 * @description get all posts data ascending by created_at and post_id for cursor-based pagination
 */
export const getAllPostsAdminQuery = async (
  cursor?: {
    created_at: Date;
    post_id: string;
  },
  limit = 10,
) => {
  const cursorCondition = cursor
    ? or(
        lt(posts.created_at, cursor.created_at),
        and(
          eq(posts.created_at, cursor.created_at),
          lt(posts.post_id, cursor.post_id),
        ),
      )
    : undefined;

  const rows = await db
    .select()
    .from(posts)
    .where(cursorCondition)
    .orderBy(desc(posts.created_at), desc(posts.post_id))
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
            post_id: data[data.length - 1].post_id,
          }
        : null,
  };
};

// ---------------- findPostById query ----------------
/**
 * @controller findPostById
 * @description find post data by post id
 */
export const findPostByIdQuery = async (post_id: string) => {
  const [post] = await db
    .select()
    .from(posts)
    .where(eq(posts.post_id, post_id))
    .limit(1)
    .execute();

  return post;
};

// ---------------- createPost query ----------------
/**
 * @controller createPost
 * @description create a new post data
 */
export const createPostQuery = async (data: NewPost) => {
  const [post] = await db.insert(posts).values(data).returning();

  return post;
};

// ---------------- attachCategoriesToPostQuery ----------------
export const attachCategoriesToPostQuery = async (
  post_id: string,
  category_ids: string[],
) => {
  await db
    .insert(postCategories)
    .values(category_ids.map((category_id) => ({ post_id, category_id })))
    .onConflictDoNothing();
};

// ---------------- findCategoryIdsQuery ----------------
export const findCategoryIdsQuery = async (category_ids: string[]) => {
  const rows = await db
    .select({ category_id: categories.category_id })
    .from(categories)
    .where(inArray(categories.category_id, category_ids));

  return rows.map((row) => row.category_id);
};

// ---------------- updatePost query ----------------
/**
 * @controller updatePost
 * @description update a single post data by post id
 */
export const updatePostQuery = async (
  user_id: string,
  post_id: string,
  data: { post_title?: string; post_description?: string },
) => {
  const [updatePost] = await db
    .update(posts)
    .set({ ...data, updated_at: new Date() })
    .where(and(eq(posts.user_id, user_id), eq(posts.post_id, post_id)))
    .returning({
      post_id: posts.post_id,
      post_title: posts.post_title,
      post_description: posts.post_description,
      updated_at: posts.updated_at,
    });

  return updatePost;
};

// ---------------- suspendPostById query ----------------
/**
 * @controller suspendPostById
 * @service suspendPostService
 * @description suspend post by post id
 */
export const suspendPostByIdQuery = async (
  post_id: string,
  post_active: boolean,
) => {
  const [post] = await db
    .update(posts)
    .set({ post_active })
    .where(eq(posts.post_id, post_id))
    .returning({
      post_id: posts.post_id,
      post_title: posts.post_title,
      post_description: posts.post_description,
      post_active: posts.post_active,
    });

  return post;
};

// ---------------- deletePostById query ----------------
/**
 * @controller deletePostById
 * @service deletePostService
 * @description delete post data and related categories by post id
 */
export const deletePostByIdQuery = async (post_id: string) => {
  const [deletedPost] = await db
    .delete(posts)
    .where(eq(posts.post_id, post_id))
    .returning();

  return deletedPost || null;
};
