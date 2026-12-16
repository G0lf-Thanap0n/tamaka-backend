import {
  getPostCreationTrendsQuery,
  getPostEngagementQuery,
  getPostOverviewQuery,
  getPostsByCategoryQuery,
  getUserByDeptQuery,
  getUserByRoleQuery,
  getUserSummarizeQuery,
} from "../../../db/schema/queries/dashboard.query";

// ---------------- getUserSummarizeService service ----------------
/**
 * @controller usersSummarize
 * @query getUserSummarizeQuery
 * @description Get all users, status, active and suspended in card for dashboard
 */
export const getUserSummarizeService = async () => {
  return await getUserSummarizeQuery();
};

// ---------------- getUserByRoleService service ----------------
/**
 * @controller usersRoleGraph
 * @query getUserByRoleQuery
 * @description Get all users role data in graph for dashboard
 */
export const getUserByRoleService = async () => {
  return await getUserByRoleQuery();
};

// ---------------- getUserByDeptService service ----------------
/**
 * @controller usersRoleGraph
 * @query getUserByDeptQuery
 * @description Get all users department data in graph for dashboard
 */
export const getUserByDeptService = async () => {
  return await getUserByDeptQuery();
};

// ---------------- getPostOverviewService service ----------------
/**
 * @controller postOverview
 * @query getPostOverviewQuery
 * @description Get all post data overview for dashboard
 */
export const getPostOverviewService = async () => {
  return await getPostOverviewQuery();
};

// ---------------- getPostByCategoryService service ----------------
/**
 * @controller postByCategory
 * @query getPostsByCategoryQuery
 * @description Get all post data by category for dashboard
 */
export const getPostByCategoryService = async () => {
  return await getPostsByCategoryQuery();
};

// ---------------- getPostCreationTrendsService service ----------------
/**
 * @controller postCreationTrends
 * @query getPostCreationTrendsQuery
 * @description Get all post fo according month for dashboard
 */
export const getPostCreationTrendsService = async () => {
  return await getPostCreationTrendsQuery();
};

// ---------------- getPostCreationTrendsService service ----------------
/**
 * @controller postEngagement
 * @query getPostEngagementQuery
 * @description Get all count like, dislike, comment for dashboard
 */
export const getPostEngagementService = async () => {
  return await getPostEngagementQuery();
};
