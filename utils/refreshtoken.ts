export const REFRESH_TTL_SEC = 7 * 24 * 60 * 60;

export const generateRefreshToken = () =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");

// DB store only hash if DB leak not expose the token itself
export const hashToken = (token: string) =>
  new Bun.CryptoHasher("sha256").update(token).digest("hex");

export const refreshExpiry = () =>
  new Date(Date.now() + REFRESH_TTL_SEC * 1000);

// use options at all set login / refresh / logout
export const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/users",
  maxAge: REFRESH_TTL_SEC,
};
