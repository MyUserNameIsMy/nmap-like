/*
  Warnings:

  - Added the required column `link` to the `Entity` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Entity" ADD COLUMN     "link" TEXT NOT NULL;
