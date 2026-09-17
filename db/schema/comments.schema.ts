import { pgTable, uuid, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users.schema";

export const comments = pgTable("comments", {
  comment_id: uuid("comment_id").primaryKey().defaultRandom(),
  user_id: uuid("user_id")
    .notNull()
    .references(() => users.user_id),
  comment_content: text("comment_content").notNull(),
  comment_active: boolean("comment_active").default(true).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

export const commentsTable = { comments } as const;

export type Table = typeof commentsTable;
