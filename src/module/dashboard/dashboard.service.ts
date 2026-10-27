import {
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
 * @query getUserSummarizeQuery
 * @description Get all users role data in graph for dashboard
 */
export const getUserByRoleService = async () => {
  return await getUserByRoleQuery();
};

// ---------------- getUserByDeptService service ----------------
/**
 * @controller usersRoleGraph
 * @query getUserSugetUserByDeptQuerymmarizeQuery
 * @description Get all users department data in graph for dashboard
 */
export const getUserByDeptService = async () => {
  return await getUserByDeptQuery();
};
