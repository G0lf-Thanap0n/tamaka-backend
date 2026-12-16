import { arrayOf, dateTime, obj, ref, uuid } from "./utils";

export const categorySchemas = {
  Category: obj(
    {
      category_id: uuid(),
      category_name: { type: "string", maxLength: 50 },
      category_active: { type: "boolean" },
      created_at: dateTime(),
      updated_at: dateTime(),
    },
    [
      "category_id",
      "category_name",
      "category_active",
      "created_at",
      "updated_at",
    ],
  ),

  CategoryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      category: ref("Category"),
    },
    ["success", "message", "category"],
  ),

  CategoriesListResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: arrayOf(ref("Category")),
      pagination: ref("CursorPagination"),
    },
    ["success", "message", "data", "pagination"],
  ),

  CreateCategoryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Category"),
    },
    ["success", "message", "data"],
  ),

  UpdateCategoryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Category"),
    },
    ["success", "message", "data"],
  ),

  SuspendedCategory: obj(
    {
      category_id: uuid(),
      category_name: { type: "string" },
      category_active: { type: "boolean" },
    },
    ["category_id", "category_name", "category_active"],
  ),

  SuspendCategoryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("SuspendedCategory"),
    },
    ["success", "message", "data"],
  ),

  DeleteCategoryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Category"),
    },
    ["success", "message", "data"],
  ),
};
