import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { users } from "./users.schema";

export const posts = pgTable("posts", {
  post_id: uuid("post_id").primaryKey().defaultRandom(),
  user_id: uuid("user_id")
    .notNull()
    .references(() => users.user_id, { onDelete: "cascade" }),
  post_title: varchar("post_title", { length: 200 }).notNull(),
  post_description: text("post_description").notNull(),
  post_active: boolean("post_active").default(true).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

export const postsTable = { posts } as const;

export type Table = typeof postsTable;
