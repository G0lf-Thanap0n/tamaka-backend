CREATE TYPE "user_department" AS ENUM('สำนักปลัด', 'สาธารณสุข', 'กองคลัง', 'งานป้องกันภัย');--> statement-breakpoint
CREATE TYPE "user_role" AS ENUM('User', 'Manager', 'Admin');--> statement-breakpoint
CREATE TYPE "vote_type" AS ENUM('like', 'dislike');--> statement-breakpoint
CREATE TABLE "categories" (
	"category_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"category_name" varchar(50) NOT NULL,
	"category_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"comment_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"comment_content" text NOT NULL,
	"comment_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post_categories" (
	"post_id" uuid,
	"category_id" uuid,
	CONSTRAINT "post_categories_pkey" PRIMARY KEY("post_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"post_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"post_title" varchar(200) NOT NULL,
	"post_description" text NOT NULL,
	"post_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"user_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_name" varchar(50) NOT NULL,
	"user_surname" varchar(50) NOT NULL,
	"user_username" varchar(50) NOT NULL UNIQUE,
	"user_password" text NOT NULL,
	"user_department" "user_department" NOT NULL,
	"user_role" "user_role" DEFAULT 'User'::"user_role" NOT NULL,
	"user_image" text,
	"user_status" boolean DEFAULT false NOT NULL,
	"user_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "votes" (
	"vote_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"post_id" uuid NOT NULL,
	"vote_type" "vote_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "votes_user_post_unique" UNIQUE("user_id","post_id")
);
--> statement-breakpoint
CREATE TABLE "votes_user" (
	"vote_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"post_id" uuid NOT NULL,
	"vote_type" "vote_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "votes_user_post_unique" UNIQUE("user_id","post_id")
);
--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_user_id_user_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("user_id");--> statement-breakpoint
ALTER TABLE "post_categories" ADD CONSTRAINT "post_categories_post_id_posts_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("post_id");--> statement-breakpoint
ALTER TABLE "post_categories" ADD CONSTRAINT "post_categories_category_id_categories_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("category_id");--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_user_id_user_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("user_id");--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_user_id_user_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("user_id");--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_post_id_posts_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("post_id");--> statement-breakpoint
ALTER TABLE "votes_user" ADD CONSTRAINT "votes_user_user_id_user_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("user_id");--> statement-breakpoint
ALTER TABLE "votes_user" ADD CONSTRAINT "votes_user_post_id_posts_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("post_id");