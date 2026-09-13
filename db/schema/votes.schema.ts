import { pgTable, uuid, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { posts } from "./posts.schema";
import { user } from "./users.schema";

// Enum variable type
export const voteTypeEnum = pgEnum("vote_type", ["like", "dislike"]);

export const votes = pgTable("votes", {
  vote_id: uuid("vote_id").primaryKey().defaultRandom(),
  user_id: uuid("user_id")
    .notNull()
    .references(() => user.user_id),
  post_id: uuid("post_id")
    .notNull()
    .references(() => posts.post_id),
  vote_type: voteTypeEnum("vote_type").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});
