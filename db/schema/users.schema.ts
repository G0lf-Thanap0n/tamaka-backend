import {
  pgTable,
  uuid,
  varchar,
  text,
  pgEnum,
  boolean,
  timestamp,
  primaryKey,
} from "drizzle-orm/pg-core";

// Enum variable type
export const userRoleEnum = pgEnum("user_role", ["User", "Manager", "Admin"]);
export const userDepartmentEnum = pgEnum("user_department", [
  "สำนักปลัด",
  "สาธารณสุข",
  "กองคลัง",
  "งานป้องกันภัย",
]);

export const users = pgTable("user", {
  user_id: uuid("user_id").primaryKey().defaultRandom(),
  user_name: varchar("user_name", { length: 50 }).notNull(),
  user_surname: varchar("user_surname", { length: 50 }).notNull(),
  user_username: varchar("user_username", { length: 50 }).notNull().unique(),
  user_password: text("user_password").notNull(),
  user_department: userDepartmentEnum("user_department").notNull(),
  user_role: userRoleEnum("user_role").default("User").notNull(),
  user_image: text("user_image"),
  user_status: boolean("user_status").default(false).notNull(),
  user_active: boolean("user_active").default(true).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

export const usersTable = { users } as const;

export type Table = typeof usersTable;
