import { count, obj } from "./utils";

export const sharedSchemas = {
  ErrorResponse: obj(
    { error: { type: "string", description: "Human readable error message" } },
    ["error"],
    "Standard error envelope used by every endpoint",
  ),

  SuccessMessage: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
    },
    ["success", "message"],
  ),

  OffsetPagination: obj(
    {
      page: count(),
      pageSize: count(),
      total: count("Total number of records"),
      totalPages: count("Total number of pages"),
    },
    ["page", "pageSize", "total", "totalPages"],
  ),

  CursorPagination: obj(
    {
      limit: count("Number of records returned"),
      hasNextPage: { type: "boolean" },
      nextCursor: {
        type: "string",
        nullable: true,
        description:
          "Opaque base64 cursor for the next page, or null when there are no more records",
      },
    },
    ["limit", "hasNextPage", "nextCursor"],
  ),
};
