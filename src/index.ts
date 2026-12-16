import { Elysia } from "elysia";
import { rateLimit } from "elysia-rate-limit";
import { cors } from "@elysiajs/cors";
import { cookie } from "@elysiajs/cookie";
import { usersRoute } from "./module/users/users.route";
import { postsRoute } from "./module/posts/posts.route";
import { votesRoute } from "./module/votes/votes.route";
import { categoriesRoute } from "./module/categories/categorires.route";
import { commentsRoute } from "./module/comment/comment.route";
import { htmlPage } from "../utils/landingPage";
import { openapiPlugin } from "./openapi/config";
import { isHttpError } from "../utils/httpError";

export const app = new Elysia()
  .use(openapiPlugin)
  .use(
    rateLimit({
      scoping: "global",
      duration: 60 * 1000,
      max: 120,
      errorResponse: new Response(
        JSON.stringify({ status: "error", message: "rate-limit reached" }),
        { status: 429, headers: { "Content-Type": "application/json" } },
      ),
    }),
  )
  .use(
    cors({
      origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
      ],
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Accept",
        "X-Requested-With",
      ],
      credentials: true,
      maxAge: 60 * 60,
      exposeHeaders: [
        "Content-Length",
        "X-RateLimit-Remaining",
        "X-RateLimit-Reset",
      ],
    }),
  )
  .use(
    cookie({
      secret: Bun.env.COOKIE_SECRET,
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: true,
    }),
  )
  .use(usersRoute)
  .use(postsRoute)
  .use(votesRoute)
  .use(categoriesRoute)
  .use(commentsRoute)
  .use(htmlPage)
  .onError(({ error, set }) => {
    if (isHttpError(error)) {
      set.status = error.status;
      return { error: error.message };
    }
  });

/**
 * Use when running locally with Bun
 * but not needed when deploying to Vercel since Vercel handles the server automatically.
 */
// app.listen(Bun.env.PORT || 3030);

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`,
);
console.log(
  `📚 API documentation at http://${app.server?.hostname}:${app.server?.port}/openapi`,
);

export type App = typeof app;
export default app;
