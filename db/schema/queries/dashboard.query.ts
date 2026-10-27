import { db } from "../../index";
import { and, count, Count, eq, InferInsertModel, sql } from "drizzle-orm";
import { users } from "../../schema/users.schema";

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
      User: sql<number>`COUNT(*) FILTER( WHERE ${users.user_role} = "User")`.mapWith(
        Number,
      ),

      Manager:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_role} = "Manager")`.mapWith(
          Number,
        ),

      Admin:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_role} = "Admin")`.mapWith(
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
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = "สำนักปลัด")`.mapWith(
          Number,
        ),

      สาธารณสุข:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = "สาธารณสุข")`.mapWith(
          Number,
        ),

      กองคลัง:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = "กองคลัง")`.mapWith(
          Number,
        ),

      งานป้องกันภัย:
        sql<number>`COUNT(*) FILTER( WHERE ${users.user_department} = "งานป้องกันภัย")`.mapWith(
          Number,
        ),
    })
    .from(users);

  return userDept;
};
