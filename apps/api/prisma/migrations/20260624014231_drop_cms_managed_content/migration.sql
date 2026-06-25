/*
  Warnings:

  - You are about to drop the `blog_posts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `categories` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `content_items` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "content_items" DROP CONSTRAINT "content_items_category_id_fkey";

-- DropTable
DROP TABLE "blog_posts";

-- DropTable
DROP TABLE "categories";

-- DropTable
DROP TABLE "content_items";
