import type { AuthContext } from "../../../middleware/authuser";
import {
  getPostByCategoryService,
  getPostCreationTrendsService,
  getPostEngagementService,
  getPostOverviewService,
  getUserByDeptService,
  getUserByRoleService,
  getUserSummarizeService,
} from "./dashboard.service";

// ---------------- USERS SUMMARIZE CONTROLLER ----------------
/**
 * @api [GET] /api/users/dashboard/users-summarize
 * @description Get all users, status, active and suspended in card for dashboard
 * @action Manager
 */
export const usersSummarize = async ({ set }: AuthContext) => {
  try {
    const userSummary = await getUserSummarizeService();

    set.status = 200;
    return {
      success: true,
      message: "User summarize retrieved successfully",
      userSummary,
    };
  } catch (err) {
    console.error("Error during get all summary users:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- USERS ROLE GRAPH CONTROLLER ----------------
/**
 * @api [GET] /api/users/dashboard/users-by-role
 * @description Get all users role data in graph for dashboard
 * @action Manager
 */
export const usersRoleGraph = async ({ set }: AuthContext) => {
  try {
    const userByRole = await getUserByRoleService();

    set.status = 200;
    return {
      success: true,
      message: "User role summary retrieved successfully",
      userByRole,
    };
  } catch (err) {
    console.error("Error during get all summarize users role:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- USERS DEPARTMENT GRAPH CONTROLLER ----------------
/**
 * @api [GET] /api/users/dashboard/users-by-dept
 * @description Get all users department data in graph for dashboard
 * @action Manager
 */
export const usersDeptGraph = async ({ set }: AuthContext) => {
  try {
    const userByDept = await getUserByDeptService();

    set.status = 200;
    return {
      success: true,
      message: "User Department retrieved successfully",
      userByDept,
    };
  } catch (err) {
    console.error("Error during get all summarize users department:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- POST OVERVIEW CONTROLLER ----------------
/**
 * @api [GET] /api/users/dashboard/post-overview
 * @description Get all post data overview for dashboard
 * @action Manager
 */
export const postOverview = async ({ set }: AuthContext) => {
  try {
    const post = await getPostOverviewService();

    set.status = 200;
    return {
      success: true,
      message: "Post overview retrieve successfully",
      post,
    };
  } catch (err) {
    console.error("Error during get all post overview:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- POST BY CATEGORY CONTROLLER ----------------
/**
 * @api [GET] /api/users/dashboard/post-by-cate
 * @description Get all post data by category for dashboard
 * @action Manager
 */
export const postByCategory = async ({ set }: AuthContext) => {
  try {
    const post = await getPostByCategoryService();

    set.status = 200;
    return {
      success: true,
      message: "Post by category retrieve successfully",
      post,
    };
  } catch (err) {
    console.error("Error during get all post by category:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- POST CREATION TRENDS CONTROLLER ----------------
/**
 * @api [GET] /api/users/dashboard/post-cate-trends
 * @description Get all post fo according month for dashboard
 * @action Manager
 */
export const postCreationTrends = async ({ set }: AuthContext) => {
  try {
    const post = await getPostCreationTrendsService();

    set.status = 200;
    return {
      success: true,
      message: "Post creation trend retrieve successfully",
      post,
    };
  } catch (err) {
    console.error("Error during get all post creation trend:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- POST CREATION TRENDS CONTROLLER ----------------
/**
 * @api [GET] /api/users/dashboard/post-engagement
 * @description Get all count like, dislike, comment for dashboard
 * @action Manager
 */
export const postEngagement = async ({ set }: AuthContext) => {
  try {
    const post = await getPostEngagementService();

    set.status = 200;
    return {
      success: true,
      message: "Post engagement retrieve successfully",
      post,
    };
  } catch (err) {
    console.error("Error during get all post engagement:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};
