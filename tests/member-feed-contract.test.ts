import { describe, expect, test } from "bun:test";
import { mapMemberFeedPost } from "../utils/member-feed-contract";

describe("member feed contract", () => {
  test("groups engagement fields under the public feed shape", () => {
    const result = mapMemberFeedPost({
      post_id: "post-1",
      user_id: "user-1",
      post_title: "A useful post",
      post_description: "Post body",
      post_active: true,
      created_at: new Date("2026-01-01T00:00:00.000Z"),
      updated_at: new Date("2026-01-01T00:00:00.000Z"),
      author: {
        user_id: "user-1",
        user_name: "Somchai",
        user_surname: "Jaiดี",
        user_username: "somchai",
        user_department: "กองคลัง",
        user_image: null,
      },
      categories: [{ category_id: "category-1", category_name: "Technology" }],
      likeCount: 4,
      dislikeCount: 1,
      commentCount: 2,
      userVote: "like",
    });

    expect(result.engagement).toEqual({
      likeCount: 4,
      dislikeCount: 1,
      commentCount: 2,
      userVote: "like",
    });
    expect(result.categories).toHaveLength(1);
  });
});
