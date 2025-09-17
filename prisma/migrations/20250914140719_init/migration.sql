-- CreateEnum
CREATE TYPE "public"."RoleEnum" AS ENUM ('ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "public"."CurrencyEnum" AS ENUM ('KZT');

-- CreateEnum
CREATE TYPE "public"."MovementEnum" AS ENUM ('FREE', 'BACK_FREE_FORWARD_REQUIRED', 'ONLY_FORWARD_REQUIRED');

-- CreateEnum
CREATE TYPE "public"."AnswerEnum" AS ENUM ('SINGLE_SELECT', 'MULTI_SELECT', 'FREE_TEXT');

-- CreateEnum
CREATE TYPE "public"."AttemptEnum" AS ENUM ('IN_PROGRESS', 'COMPLETED');

-- CreateTable
CREATE TABLE "public"."Admin" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "photo_url" TEXT,
    "role" "public"."RoleEnum" NOT NULL DEFAULT 'ADMIN',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "photo_url" TEXT,
    "date_of_birth" TIMESTAMP(3) NOT NULL,
    "wallet_balance" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "wallet_currency" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Questionnaire" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "time" INTEGER NOT NULL,
    "cover" TEXT NOT NULL,
    "price_amount" DECIMAL(65,30) NOT NULL,
    "price_currency" TEXT NOT NULL,
    "time_limit" BOOLEAN NOT NULL DEFAULT false,
    "movement" "public"."MovementEnum" NOT NULL DEFAULT 'FREE',
    "shuffle_questions" BOOLEAN NOT NULL DEFAULT false,
    "shuffle_answers" BOOLEAN NOT NULL DEFAULT false,
    "author_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Questionnaire_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Question" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "video_url" TEXT,
    "image_url" TEXT,
    "audio_url" TEXT,
    "answer_type" "public"."AnswerEnum" NOT NULL DEFAULT 'SINGLE_SELECT',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "questionnaire_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Answer" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "is_correct" BOOLEAN NOT NULL DEFAULT false,
    "question_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Answer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."QuizAttempt" (
    "id" TEXT NOT NULL,
    "student_id" TEXT NOT NULL,
    "questionnaire_id" TEXT NOT NULL,
    "status" "public"."AttemptEnum" NOT NULL DEFAULT 'IN_PROGRESS',
    "score" DOUBLE PRECISION,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuizAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StudentAnswer" (
    "id" TEXT NOT NULL,
    "quiz_attempt_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "selected_answer_id" TEXT,
    "free_text_answer" TEXT,
    "is_correct_at_time_of_submission" BOOLEAN,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "public"."Admin"("email");

-- CreateIndex
CREATE INDEX "Questionnaire_author_id_idx" ON "public"."Questionnaire"("author_id");

-- CreateIndex
CREATE INDEX "Question_questionnaire_id_idx" ON "public"."Question"("questionnaire_id");

-- CreateIndex
CREATE INDEX "Answer_question_id_idx" ON "public"."Answer"("question_id");

-- CreateIndex
CREATE INDEX "QuizAttempt_student_id_idx" ON "public"."QuizAttempt"("student_id");

-- CreateIndex
CREATE INDEX "QuizAttempt_questionnaire_id_idx" ON "public"."QuizAttempt"("questionnaire_id");

-- CreateIndex
CREATE INDEX "StudentAnswer_quiz_attempt_id_idx" ON "public"."StudentAnswer"("quiz_attempt_id");

-- CreateIndex
CREATE INDEX "StudentAnswer_question_id_idx" ON "public"."StudentAnswer"("question_id");

-- CreateIndex
CREATE INDEX "StudentAnswer_selected_answer_id_idx" ON "public"."StudentAnswer"("selected_answer_id");

-- AddForeignKey
ALTER TABLE "public"."Questionnaire" ADD CONSTRAINT "Questionnaire_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "public"."Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Question" ADD CONSTRAINT "Question_questionnaire_id_fkey" FOREIGN KEY ("questionnaire_id") REFERENCES "public"."Questionnaire"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Answer" ADD CONSTRAINT "Answer_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QuizAttempt" ADD CONSTRAINT "QuizAttempt_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QuizAttempt" ADD CONSTRAINT "QuizAttempt_questionnaire_id_fkey" FOREIGN KEY ("questionnaire_id") REFERENCES "public"."Questionnaire"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StudentAnswer" ADD CONSTRAINT "StudentAnswer_quiz_attempt_id_fkey" FOREIGN KEY ("quiz_attempt_id") REFERENCES "public"."QuizAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StudentAnswer" ADD CONSTRAINT "StudentAnswer_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StudentAnswer" ADD CONSTRAINT "StudentAnswer_selected_answer_id_fkey" FOREIGN KEY ("selected_answer_id") REFERENCES "public"."Answer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
