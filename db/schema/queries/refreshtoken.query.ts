import { and, eq, isNull, lt, sql } from "drizzle-orm";
import { db } from "../../index";
import {
  refreshTokens,
  type NewRefreshToken,
  type RefreshToken,
} from "../refresh_token.schema";

export const createRefreshTokenQuery = async (data: NewRefreshToken) => {
  const [token] = await db.insert(refreshTokens).values(data).returning();
  return token;
};

export const findRefreshTokenByHashQuery = async (token_hash: string) => {
  const [token] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.token_hash, token_hash))
    .limit(1);
  return token;
};

// revoke old + create new atomically in a single statement.
//
// The neon-http driver has no interactive transactions, so this uses a
// data-modifying CTE: the INSERT only happens when the UPDATE actually revoked
// a still-active token. An empty result means the token was already used.
export const rotateRefreshTokenQuery = async (
  old: RefreshToken,
  newHash: string,
  expiresAt: Date,
) => {
  const result = await db.execute<RefreshToken>(sql`
    WITH revoked AS (
      UPDATE "refresh_tokens"
      SET "revoked_at" = now()
      WHERE "token_id" = ${old.token_id} AND "revoked_at" IS NULL
      RETURNING "user_id", "session_id"
    )
    INSERT INTO "refresh_tokens" ("user_id", "token_hash", "session_id", "expires_at")
    SELECT "user_id", ${newHash}, "session_id", ${expiresAt}
    FROM revoked
    RETURNING *
  `);

  return result.rows[0] ?? null;
};

// revoke all session (use when logout and when detected reuse)
export const revokeSessionQuery = async (session_id: string) =>
  db
    .update(refreshTokens)
    .set({ revoked_at: new Date() })
    .where(
      and(
        eq(refreshTokens.session_id, session_id),
        isNull(refreshTokens.revoked_at),
      ),
    );

// revoke all session of user (use when suspend)
export const revokeAllUserTokensQuery = async (user_id: string) =>
  db
    .update(refreshTokens)
    .set({ revoked_at: new Date() })
    .where(
      and(eq(refreshTokens.user_id, user_id), isNull(refreshTokens.revoked_at)),
    );

// delete token expried
export const deleteExpiredTokensQuery = async () =>
  db.delete(refreshTokens).where(lt(refreshTokens.expires_at, new Date()));
