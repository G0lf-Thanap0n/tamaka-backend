import { db } from "../../index";
import { posts } from "../../schema/posts.schema";
import { postCategories } from "../../schema/postcategories.schema";
import { categories } from "../../schema/categories.schema";
import { users } from "../../schema/users.schema";
import {
  and,
  desc,
  eq,
  inArray,
  ilike,
  lt,
  or,
  sql,
} from "drizzle-orm";
import type { InferInsertModel } from "drizzle-orm";
import {
  mapMemberFeedPost,
  type MemberFeedCategory,
  type MemberFeedRow,
} from "../../../utils/member-feed-contract";

export type NewPost = InferInsertModel<typeof posts>;

// ---------------- getMemberFeed query ----------------
/**
 * @controller getMemberFeed
 * @service getMemberFeedService
 * @description get member feed data with engagement and categories for cursor-based pagination
 */
export const getMemberFeedQuery = async (
  user_id: string,
  cursor?: {
    created_at: Date;
    post_id: string;
  },
  limit = 10,
  search?: string,
  authorId?: string,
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

  const searchCondition = search
    ? or(
        ilike(posts.post_title, `%${search}%`),
        ilike(posts.post_description, `%${search}%`),
      )
    : undefined;

  const authorCondition = authorId ? eq(posts.user_id, authorId) : undefined;

  const rows = await db
    .select({
      post_id: posts.post_id,
      user_id: posts.user_id,
      post_title: posts.post_title,
      post_description: posts.post_description,
      post_active: posts.post_active,
      created_at: posts.created_at,
      updated_at: posts.updated_at,
      author: {
        user_id: users.user_id,
        user_name: users.user_name,
        user_surname: users.user_surname,
        user_username: users.user_username,
        user_department: users.user_department,
        user_image: users.user_image,
      },
      categories: sql<MemberFeedCategory[]>`
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'category_id', category.category_id,
                'category_name', category.category_name
              )
            )
            FROM post_categories post_category
            INNER JOIN categories category
              ON category.category_id = post_category.category_id
            WHERE post_category.post_id = ${posts.post_id}
              AND category.category_active = true
          ),
          '[]'::json
        )
      `,
      likeCount: sql<number>`
        (
          SELECT COUNT(*)::int
          FROM votes vote
          WHERE vote.post_id = ${posts.post_id}
            AND vote.vote_type = 'like'
        )
      `,
      dislikeCount: sql<number>`
        (
          SELECT COUNT(*)::int
          FROM votes vote
          WHERE vote.post_id = ${posts.post_id}
            AND vote.vote_type = 'dislike'
        )
      `,
      commentCount: sql<number>`
        (
          SELECT COUNT(*)::int
          FROM comments comment
          WHERE comment.post_id = ${posts.post_id}
            AND comment.comment_active = true
        )
      `,
      userVote: sql<"like" | "dislike" | null>`
        (
          SELECT vote.vote_type::text
          FROM votes vote
          WHERE vote.post_id = ${posts.post_id}
            AND vote.user_id = ${user_id}
          LIMIT 1
        )
      `,
    })
    .from(posts)
    .innerJoin(users, eq(posts.user_id, users.user_id))
    .where(
      and(
        eq(posts.post_active, true),
        ...(cursorCondition ? [cursorCondition] : []),
        ...(searchCondition ? [searchCondition] : []),
        ...(authorCondition ? [authorCondition] : []),
      ),
    )
    .orderBy(desc(posts.created_at), desc(posts.post_id))
    .limit(limit + 1);

  const hasNextPage = rows.length > limit;
  const data = (hasNextPage ? rows.slice(0, limit) : rows).map((row) =>
    mapMemberFeedPost(row as MemberFeedRow),
  );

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
