import { arrayOf, count, obj, ref, uuid } from "./utils";

export const dashboardSchemas = {
  UserSummary: obj(
    {
      totalUsers: count(),
      activeUsers: count(),
      onlineUsers: count(),
      suspendedUsers: count(),
    },
    ["totalUsers", "activeUsers", "onlineUsers", "suspendedUsers"],
  ),

  UserSummaryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      userSummary: ref("UserSummary"),
    },
    ["success", "message", "userSummary"],
  ),

  UserRoleGraph: obj(
    {
      User: count(),
      Manager: count(),
      Admin: count(),
    },
    ["User", "Manager", "Admin"],
  ),

  UserRoleGraphResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      userByRole: ref("UserRoleGraph"),
    },
    ["success", "message", "userByRole"],
  ),

  UserDeptGraph: obj(
    {
      สำนักปลัด: count(),
      สาธารณสุข: count(),
      กองคลัง: count(),
      งานป้องกันภัย: count(),
    },
    ["สำนักปลัด", "สาธารณสุข", "กองคลัง", "งานป้องกันภัย"],
  ),

  UserDeptGraphResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      userByDept: ref("UserDeptGraph"),
    },
    ["success", "message", "userByDept"],
  ),

  PostOverview: obj(
    {
      totalPosts: count(),
      postsThisMonth: count(),
    },
    ["totalPosts", "postsThisMonth"],
  ),

  PostOverviewResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      post: ref("PostOverview"),
    },
    ["success", "message", "post"],
  ),

  PostByCategory: obj(
    {
      categoryId: uuid(),
      categoryName: { type: "string" },
      postCount: count(),
    },
    ["categoryId", "categoryName", "postCount"],
  ),

  PostByCategoryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      post: arrayOf(ref("PostByCategory")),
    },
    ["success", "message", "post"],
  ),

  PostCreationTrend: obj(
    {
      month: {
        type: "string",
        description: "Month in YYYY-MM format",
        example: "2026-11",
      },
      postCount: count(),
    },
    ["month", "postCount"],
  ),

  PostCreationTrendResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      post: arrayOf(ref("PostCreationTrend")),
    },
    ["success", "message", "post"],
  ),

  PostEngagement: obj(
    {
      likeCount: count(),
      dislikeCount: count(),
      commentCount: count(),
    },
    ["likeCount", "dislikeCount", "commentCount"],
  ),

  PostEngagementResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      post: ref("PostEngagement"),
    },
    ["success", "message", "post"],
  ),
};
