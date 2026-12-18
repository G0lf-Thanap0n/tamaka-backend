import type { NewUser } from "../../../db/schema/queries/users.query";
import {
  findUserByUsernameQuery,
  createUserQuery,
  findUserForLoginQuery,
  getAllUsersQuery,
  findUserByIdQuery,
  updateUserQuery,
  suspendUserQuery,
  deleteUserQuery,
  countUsersQuery,
  findUserProfileByIdQuery,
} from "../../../db/schema/queries/users.query";
import { uploadImage, deleteOldImage } from "../../../utils/uploadimage";
import {
  generateRefreshToken,
  hashToken,
  refreshExpiry,
} from "../../../utils/refreshtoken";
import {
  createRefreshTokenQuery,
  findRefreshTokenByHashQuery,
  revokeSessionQuery,
  rotateRefreshTokenQuery,
} from "../../../db/schema/queries/refreshtoken.query";

// ---------------- registerUserSerivce service ----------------
/**
 * @controller signupUser
 * @query findUserByUsername query
 * @description check if the user already exists by username
 */
export const registerUserSerivce = async (data: NewUser) => {
  const userExists = await findUserByUsernameQuery(data.user_username);

  return userExists;
};

// ---------------- signupUserService service ----------------
/**
 * @controller signupUser
 * @query createUserQuery
 * @description hash user password by bun.js
 */
export const signupUserService = async (data: NewUser) => {
  const hashedPassword = await Bun.password.hash(data.user_password);

  return createUserQuery({ ...data, user_password: hashedPassword });
};

// ---------------- findUserForLoginService service ----------------
/**
 * @controller signupUser
 * @query findUserForLoginQuery
 * @description find user by username for login
 */
export const findUserForLoginService = async (user_username: string) => {
  return await findUserForLoginQuery(user_username);
};

// ---------------- findUserByIdService service ----------------
/**
 * @controller getCurrentUser
 * @description retrive a user profile data
 */
export const findUserProfileByIdService = async (user_id: string) => {
  return await findUserProfileByIdQuery(user_id);
};

// ---------------- getAllUsersService service ----------------
/**
 * @controller signupUser
 * @query getAllUsers query, countUsers query
 * @description retrive all users data and total count by pagination
 */
export const getAllUsersService = async (page: number, pageSize: number) => {
  const [usersData, total] = await Promise.all([
    getAllUsersQuery(page, pageSize),
    countUsersQuery(),
  ]);

  return {
    data: usersData,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

// ---------------- findUserByIdService service ----------------
/**
 * @controller findUserById
 * @query findUserByIdQuery
 * @description retrive a users data by id
 */
export const findUserByIdService = async (user_id: string) => {
  return await findUserByIdQuery(user_id);
};

// ---------------- updateUserService service ----------------
/**
 * @controller updateUser
 * @query updateUserQuery
 * @description update user data by id
 */
export const updateUserService = async (
  user_id: string,
  data: {
    user_name?: string;
    user_surname?: string;
    user_username?: string;
    user_department?: "สำนักปลัด" | "สาธารณสุข" | "กองคลัง" | "งานป้องกันภัย";
    user_image?: File | string | null;
  },
) => {
  const currentUser = await findUserByIdQuery(user_id);
  if (!currentUser) return null;

  let imageUrl: string | null | undefined = undefined;

  if (data.user_image instanceof File) {
    if (currentUser.user_image) {
      await deleteOldImage(currentUser.user_image);
    }

    imageUrl = await uploadImage(data.user_image);
  } else if (data.user_image === null) {
    if (currentUser.user_image) {
      await deleteOldImage(currentUser.user_image);
    }
    imageUrl = null;
  }

  return await updateUserQuery(user_id, {
    user_name: data.user_name,
    user_surname: data.user_surname,
    user_username: data.user_username,
    user_department: data.user_department,
    user_image: imageUrl,
  });
};

// ---------------- suspendUserService service ----------------
/**
 * @controller suspendUserById
 * @query suspendUserQuery
 * @description suspend user by id
 */
export const suspendUserService = async (
  user_id: string,
  user_active: boolean,
) => {
  return await suspendUserQuery(user_id, user_active);
};

// ---------------- deleteUserService service ----------------
/**
 * @controller deleteUser
 * @query deleteUser
 * @description delete user data by id
 */
export const deleteUserService = async (user_id: string) => {
  return await deleteUserQuery(user_id);
};

// ---------------- issueRefreshToken Service ----------------
export const issueRefreshTokenService = async (user_id: string) => {
  const raw = generateRefreshToken();

  await createRefreshTokenQuery({
    user_id,
    token_hash: hashToken(raw),
    session_id: crypto.randomUUID(),
    expires_at: refreshExpiry(),
  });

  return raw; // send to controller in cookie, don't store raw in DB
};

// ---------------- rotateRefreshToken Service ----------------
type RefreshResult =
  | {
      ok: true;
      user: NonNullable<Awaited<ReturnType<typeof findUserByIdQuery>>>;
      refreshToken: string;
    }
  | { ok: false; reason: "invalid" | "expired" | "reused" | "inactive" };

export const rotateRefreshTokenService = async (
  raw: string,
): Promise<RefreshResult> => {
  const stored = await findRefreshTokenByHashQuery(hashToken(raw));
  if (!stored) return { ok: false, reason: "invalid" };

  // token that has been revoke but use again = might be stolen → kill the whole session
  if (stored.revoked_at) {
    await revokeSessionQuery(stored.session_id);
    return { ok: false, reason: "reused" };
  }

  if (stored.expires_at < new Date()) return { ok: false, reason: "expired" };

  // check status always if suspend can't refresh token
  const user = await findUserByIdQuery(stored.user_id);
  if (!user || !user.user_active) return { ok: false, reason: "inactive" };

  const newRaw = generateRefreshToken();
  const rotated = await rotateRefreshTokenQuery(
    stored,
    hashToken(newRaw),
    refreshExpiry(),
  );

  if (!rotated) {
    await revokeSessionQuery(stored.session_id);
    return { ok: false, reason: "reused" };
  }

  return { ok: true, user, refreshToken: newRaw };
};

// ---------------- revokeRefreshToken Service ----------------
export const revokeRefreshTokenService = async (raw: string) => {
  const stored = await findRefreshTokenByHashQuery(hashToken(raw));
  if (stored) await revokeSessionQuery(stored.session_id);
};
