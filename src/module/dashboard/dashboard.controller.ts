import { AuthContext } from "../../../middleware/authuser";
import {
  getUserByDeptService,
  getUserByRoleService,
  getUserSummarizeService,
} from "./dashboard.service";

// ---------------- USERS SUMMARIZE CONTROLLER ----------------
/**
 * @api [GET]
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
 * @api [GET]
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
 * @api [GET]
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
