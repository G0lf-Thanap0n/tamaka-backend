import { arrayOf, dateTime, obj, ref, uuid } from "./utils";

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
