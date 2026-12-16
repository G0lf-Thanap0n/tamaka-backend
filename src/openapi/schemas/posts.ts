import {
  arrayOf,
  dateTime,
  nullableString,
  obj,
  ref,
  uuid,
} from "./utils";

export const postSchemas = {
  Post: obj(
    {
      post_id: uuid(),
      user_id: uuid("Author user id"),
      post_title: { type: "string", maxLength: 200 },
      post_description: { type: "string", maxLength: 500 },
      post_active: { type: "boolean" },
      created_at: dateTime(),
      updated_at: dateTime(),
    },
    [
      "post_id",
      "user_id",
      "post_title",
      "post_description",
      "post_active",
      "created_at",
      "updated_at",
    ],
  ),

  PostResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      post: ref("Post"),
    },
    ["success", "message", "post"],
  ),

  PostsListResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: arrayOf(ref("Post")),
      pagination: ref("CursorPagination"),
    },
    ["success", "message", "data", "pagination"],
  ),

  MemberFeedAuthor: obj(
    {
      user_id: uuid(),
      user_name: { type: "string", maxLength: 50 },
      user_surname: { type: "string", maxLength: 50 },
      user_username: { type: "string", maxLength: 50 },
      user_department: {
        type: "string",
        enum: ["สำนักปลัด", "สาธารณสุข", "กองคลัง", "งานป้องกันภัย"],
      },
      user_image: nullableString,
    },
    [
      "user_id",
      "user_name",
      "user_surname",
      "user_username",
      "user_department",
      "user_image",
    ],
  ),

  MemberFeedCategory: obj(
    {
      category_id: uuid(),
      category_name: { type: "string", maxLength: 50 },
    },
    ["category_id", "category_name"],
  ),

  MemberFeedEngagement: obj(
    {
      likeCount: { type: "integer" },
      dislikeCount: { type: "integer" },
      commentCount: { type: "integer" },
      userVote: {
        type: "string",
        enum: ["like", "dislike"],
        nullable: true,
      },
    },
    ["likeCount", "dislikeCount", "commentCount", "userVote"],
  ),

  MemberFeedPost: obj(
    {
      post_id: uuid(),
      user_id: uuid("Author user id"),
      post_title: { type: "string", maxLength: 200 },
      post_description: { type: "string", maxLength: 500 },
      post_active: { type: "boolean" },
      created_at: dateTime(),
      updated_at: dateTime(),
      author: ref("MemberFeedAuthor"),
      categories: arrayOf(ref("MemberFeedCategory")),
      engagement: ref("MemberFeedEngagement"),
    },
    [
      "post_id",
      "user_id",
      "post_title",
      "post_description",
      "post_active",
      "created_at",
      "updated_at",
      "author",
      "categories",
      "engagement",
    ],
  ),

  MemberPostsListResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: arrayOf(ref("MemberFeedPost")),
      pagination: ref("CursorPagination"),
    },
    ["success", "message", "data", "pagination"],
  ),

  CreatePostResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Post"),
    },
    ["success", "message", "data"],
  ),

  AttachCategoriesToPostResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: obj(
        {
          post_id: uuid(),
          category_ids: arrayOf(uuid()),
        },
        ["post_id", "category_ids"],
      ),
    },
    ["success", "message", "data"],
  ),

  UpdatedPost: obj(
    {
      post_id: uuid(),
      post_title: { type: "string" },
      post_description: { type: "string" },
      updated_at: dateTime(),
    },
    ["post_id", "post_title", "post_description", "updated_at"],
  ),

  UpdatePostResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("UpdatedPost"),
    },
    ["success", "message", "data"],
  ),

  SuspendedPost: obj(
    {
      post_id: uuid(),
      post_title: { type: "string" },
      post_description: { type: "string" },
      post_active: { type: "boolean" },
    },
    ["post_id", "post_title", "post_description", "post_active"],
  ),

  SuspendPostResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("SuspendedPost"),
    },
    ["success", "message", "data"],
  ),

  DeletePostResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Post"),
    },
    ["success", "message", "data"],
  ),
};
