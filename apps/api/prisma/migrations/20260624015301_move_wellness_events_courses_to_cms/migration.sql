/*
  Warnings:

  - You are about to drop the `course_modules` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `courses` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `events` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `lessons` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `wellness_items` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `workshops` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "course_modules" DROP CONSTRAINT "course_modules_course_id_fkey";

-- DropForeignKey
ALTER TABLE "lessons" DROP CONSTRAINT "lessons_module_id_fkey";

-- DropTable
DROP TABLE "course_modules";

-- DropTable
DROP TABLE "courses";

-- DropTable
DROP TABLE "events";

-- DropTable
DROP TABLE "lessons";

-- DropTable
DROP TABLE "wellness_items";

-- DropTable
DROP TABLE "workshops";
