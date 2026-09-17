import { pgTable, uuid, primaryKey } from "drizzle-orm/pg-core";
import { posts } from "./posts.schema";
import { categories } from "./categories.schema";

export const postCategories = pgTable(
  "post_categories",
  {
    post_id: uuid("post_id")
      .notNull()
      .references(() => posts.post_id),
    category_id: uuid("category_id")
      .notNull()
      .references(() => categories.category_id),
  },
  (table) => [
    primaryKey({
      columns: [table.post_id, table.category_id],
    }),
  ],
);

export const postCategoriesTable = { postCategories } as const;

export type Table = typeof postCategoriesTable;
