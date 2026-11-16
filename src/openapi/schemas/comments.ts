import { arrayOf, dateTime, obj, ref, uuid } from "./utils";

export const commentSchemas = {
  Comment: obj(
    {
      comment_id: uuid(),
      post_id: uuid(),
      user_id: uuid("Author user id"),
      comment_content: { type: "string", maxLength: 500 },
      comment_active: { type: "boolean" },
      created_at: dateTime(),
      updated_at: dateTime(),
    },
    [
      "comment_id",
      "post_id",
      "user_id",
      "comment_content",
      "comment_active",
      "created_at",
      "updated_at",
    ],
  ),

  CommentsListResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: arrayOf(ref("Comment")),
      pagination: ref("CursorPagination"),
    },
    ["success", "message", "data", "pagination"],
  ),

  CreateCommentResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Comment"),
    },
    ["success", "message", "data"],
  ),

  UpdatedComment: obj(
    {
      comment_id: uuid(),
      comment_content: { type: "string" },
      updated_at: dateTime(),
    },
    ["comment_id", "comment_content", "updated_at"],
  ),

  UpdateCommentResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("UpdatedComment"),
    },
    ["success", "message", "data"],
  ),

  SuspendedComment: obj(
    {
      comment_id: uuid(),
      comment_content: { type: "string" },
      comment_active: { type: "boolean" },
    },
    ["comment_id", "comment_content", "comment_active"],
  ),

  SuspendCommentResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("SuspendedComment"),
    },
    ["success", "message", "data"],
  ),

  DeleteCommentResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Comment"),
    },
    ["success", "message", "data"],
  ),
};
