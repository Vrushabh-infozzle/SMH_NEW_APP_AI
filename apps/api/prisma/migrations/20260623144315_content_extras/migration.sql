-- CreateTable
CREATE TABLE "wellness_items" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "kicker" TEXT NOT NULL DEFAULT '',
    "duration" TEXT NOT NULL DEFAULT '',
    "image" TEXT NOT NULL,
    "video_url" TEXT NOT NULL DEFAULT '',
    "level" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wellness_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog_posts" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "read_time" TEXT NOT NULL DEFAULT '5 min read',
    "excerpt" TEXT NOT NULL DEFAULT '',
    "author_name" TEXT NOT NULL DEFAULT 'Star Magic',
    "author_role" TEXT NOT NULL DEFAULT 'Healer',
    "author_avatar" TEXT NOT NULL DEFAULT '',
    "body" JSONB NOT NULL DEFAULT '[]',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blog_posts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "wellness_items_kind_idx" ON "wellness_items"("kind");
