/*
  Warnings:

  - Added the required column `telegram_id` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."QuestionnaireStatusEnum" AS ENUM ('PUBLSIHED', 'ARCHIVED', 'DRAFT');

-- AlterTable
ALTER TABLE "public"."Questionnaire" ADD COLUMN     "status" "public"."QuestionnaireStatusEnum" NOT NULL DEFAULT 'DRAFT';

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "telegram_id" TEXT NOT NULL;
