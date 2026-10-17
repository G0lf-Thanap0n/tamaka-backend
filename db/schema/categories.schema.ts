import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

export const categories = pgTable(
  "categories",
  {
    category_id: uuid("category_id").primaryKey().defaultRandom(),
    category_name: varchar("category_name", { length: 50 }).notNull(),
    category_active: boolean("category_active").default(true).notNull(),
    created_at: timestamp("created_at").defaultNow().notNull(),
    updated_at: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("categories_category_name_unique").on(table.category_name),
  ],
);

export const categoriesTable = { categories } as const;

export type Table = typeof categoriesTable;
