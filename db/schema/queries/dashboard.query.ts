import { db } from "../../index";
import {
  count,
  countDistinct,
  eq,
  gte,
  sql,
} from "drizzle-orm";
import type { InferInsertModel } from "drizzle-orm";
import { users } from "../../schema/users.schema";
import { posts } from "../posts.schema";
import { categories } from "../categories.schema";
import { postCategories } from "../postcategories.schema";
import { comments } from "../comments.schema";
import { votes } from "../votes.schema";

export type NewUser = InferInsertModel<typeof users>;

// ---------------- getUserSummarizeQuery query ----------------
/**
 * @controller usersSummarize
 * @service getUserSummarizeService
 * @description Get all users, status, active and suspended data from users table
 */
export const getUserSummarizeQuery = async () => {
  const [userSummary] = await db
    .select({
      totalUsers: sql<number>`COUNT(*)`.mapWith(Number),

      activeUsers:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_active} = true)`.mapWith(
          Number,
        ),

      onlineUsers:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_status} = true)`.mapWith(
          Number,
        ),

      suspendedUsers:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_active} = false)`.mapWith(
          Number,
        ),
    })
    .from(users);

  return userSummary;
};

// ---------------- getUserSummarizeQuery query ----------------
/**
 * @controller usersRoleGraph
 * @service getUserByRoleService
 * @description Get all users role data by user_role from users table
 */
export const getUserByRoleQuery = async () => {
  const [userRole] = await db
    .select({
      User: sql<number>`COUNT(*) FILTER( WHERE ${users.user_role} = 'User')`.mapWith(
        Number,
      ),

      Manager:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_role} = 'Manager')`.mapWith(
          Number,
        ),

      Admin:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_role} = 'Admin')`.mapWith(
          Number,
        ),
    })
    .from(users);

  return userRole;
};

// ---------------- getUserSummarizeQuery query ----------------
/**
 * @controller usersDeptGraph
 * @service getUserByDeptService
 * @description Get all users department data by user_department from users table
 */
export const getUserByDeptQuery = async () => {
  const [userDept] = await db
    .select({
      สำนักปลัด:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = 'สำนักปลัด')`.mapWith(
          Number,
        ),

      สาธารณสุข:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = 'สาธารณสุข')`.mapWith(
          Number,
        ),

      กองคลัง:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = 'กองคลัง')`.mapWith(
          Number,
        ),

      งานป้องกันภัย:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = 'งานป้องกันภัย')`.mapWith(
          Number,
        ),
    })
    .from(users);

  return userDept;
};

// ---------------- getUserSummarizeQuery query ----------------
/**
 * @controller postOverview
 * @service getPostOverviewServiece
 * @description Get all total posts and amount of post time creation for dashboard
 */
export const getPostOverviewQuery = async () => {
  const [post] = await db
    .select({
      totalPosts: sql<number>`COUNT(*)`.mapWith(Number),
      postsThisMonth: sql<number>`
        COUNT(*) FILTER (
          WHERE ${posts.created_at} >=
            DATE_TRUNC('month', CURRENT_DATE)
          AND ${posts.created_at} <
            DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
        )
      `.mapWith(Number),
    })
    .from(posts);
  return post;
};

// ---------------- getPostByCategoryQuery query ----------------
/**
 * @controller postByCategory
 * @service getPostByCategoryService
 * @description Get all post data by category for dashboard
 */
export const getPostsByCategoryQuery = async () => {
  return await db
    .select({
      categoryId: categories.category_id,
      categoryName: categories.category_name,
      postCount: countDistinct(posts.post_id),
    })
    .from(categories)
    .leftJoin(
      postCategories,
      eq(categories.category_id, postCategories.category_id),
    )
    .leftJoin(posts, eq(postCategories.post_id, posts.post_id))
    .groupBy(categories.category_id, categories.category_name)
    .orderBy(categories.category_name);
};

// ---------------- getPostCreationTrendsQuery query ----------------
/**
 * @controller postCreationTrends
 * @service getPostCreationTrendsService
 * @description Get all post fo according month for dashboard
 */
export const getPostCreationTrendsQuery = async () => {
  return await db
    .select({
      month: sql<string>`
        TO_CHAR(
          DATE_TRUNC('month', ${posts.created_at}),
          'YYYY-MM'
        )
      `,
      postCount: sql<number>`
      COUNT(*)
      `.mapWith(Number),
    })
    .from(posts)
    .where(
      gte(
        posts.created_at,
        sql`DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '11 months'`,
      ),
    )
    .groupBy(sql`DATE_TRUNC('month', ${posts.created_at})`)
    .orderBy(sql`DATE_TRUNC('month', ${posts.created_at})`);
};

// ---------------- getPostEngagementQuery query ----------------
/**
 * @controller postEngagement
 * @service getPostEngagementService
 * @description Get all count like, dislike, comment for dashboard
 */
export const getPostEngagementQuery = async () => {
  const [[like], [dislike], [commentResult]] = await Promise.all([
    db
      .select({ count: count() })
      .from(votes)
      .where(eq(votes.vote_type, "like")),

    db
      .select({ count: count() })
      .from(votes)
      .where(eq(votes.vote_type, "dislike")),

    db.select({ count: count() }).from(comments),
  ]);

  return {
    likeCount: like.count,
    dislikeCount: dislike.count,
    commentCount: commentResult.count,
  };
};
