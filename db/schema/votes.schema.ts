import {
  pgTable,
  unique,
  uuid,
  pgEnum,
  timestamp,
  alias,
} from "drizzle-orm/pg-core";
import { posts } from "./posts.schema";
import { users } from "./users.schema";

// Enum variable type
export const voteTypeEnum = pgEnum("vote_type", ["like", "dislike"]);

export const votes = pgTable(
  "votes",
  {
    vote_id: uuid("vote_id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.user_id),
    post_id: uuid("post_id")
      .notNull()
      .references(() => posts.post_id),
    vote_type: voteTypeEnum("vote_type").notNull(),
    created_at: timestamp("created_at").defaultNow().notNull(),
    updated_at: timestamp("updated_at").defaultNow().notNull(),
  },

  //  Unique constraint for user_id and post_id
  (table) => [
    unique("votes_user_post_unique").on(table.user_id, table.post_id),
  ],
);

//  Alias for votes table
export const votesUser = alias(votes, "votes_user");

export const votesTable = { votes } as const;

export type Table = typeof votesTable;
