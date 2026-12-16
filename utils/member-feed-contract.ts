import type { AuthUser } from "../middleware/authuser";

export interface MemberFeedCategory {
  category_id: string;
  category_name: string;
}

export interface MemberFeedAuthor {
  user_id: string;
  user_name: string;
  user_surname: string;
  user_username: string;
  user_department: AuthUser["user_department"];
  user_image: string | null;
}

export interface MemberFeedRow {
  post_id: string;
  user_id: string;
  post_title: string;
  post_description: string;
  post_active: boolean;
  created_at: Date;
  updated_at: Date;
  author: MemberFeedAuthor;
  categories: MemberFeedCategory[];
  likeCount: number;
  dislikeCount: number;
  commentCount: number;
  userVote: "like" | "dislike" | null;
}

export interface MemberFeedPost extends Omit<
  MemberFeedRow,
  "likeCount" | "dislikeCount" | "commentCount" | "userVote"
> {
  engagement: {
    likeCount: number;
    dislikeCount: number;
    commentCount: number;
    userVote: "like" | "dislike" | null;
  };
}

export function mapMemberFeedPost(row: MemberFeedRow): MemberFeedPost {
  const { likeCount, dislikeCount, commentCount, userVote, ...post } = row;

  return {
    ...post,
    engagement: {
      likeCount,
      dislikeCount,
      commentCount,
      userVote,
    },
  };
}
