/*
  Warnings:

  - The values [SOLO,CLASS] on the enum `AssaultMode` will be removed. If these variants are still used in the database, this will fail.
  - The values [UPCOMING] on the enum `AssaultStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [TRUE_FALSE,ERROR_CORRECTION] on the enum `QuestionType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `territoryContribution` on the `AssaultResult` table. All the data in the column will be lost.
  - You are about to drop the column `capitalUnlocked` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `firstLogin` on the `User` table. All the data in the column will be lost.
  - Changed the type of `correctAnswer` on the `Question` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AssaultMode_new" AS ENUM ('INDIVIDUAL', 'TEAM');
ALTER TABLE "Assault" ALTER COLUMN "mode" TYPE "AssaultMode_new" USING ("mode"::text::"AssaultMode_new");
ALTER TYPE "AssaultMode" RENAME TO "AssaultMode_old";
ALTER TYPE "AssaultMode_new" RENAME TO "AssaultMode";
DROP TYPE "public"."AssaultMode_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "AssaultStatus_new" AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED');
ALTER TABLE "public"."Assault" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Assault" ALTER COLUMN "status" TYPE "AssaultStatus_new" USING ("status"::text::"AssaultStatus_new");
ALTER TYPE "AssaultStatus" RENAME TO "AssaultStatus_old";
ALTER TYPE "AssaultStatus_new" RENAME TO "AssaultStatus";
DROP TYPE "public"."AssaultStatus_old";
ALTER TABLE "Assault" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "QuestionType_new" AS ENUM ('MCQ', 'FILL_BLANK', 'PARAGRAPH', 'MATCHING', 'MULTI_CORRECT');
ALTER TABLE "Question" ALTER COLUMN "type" TYPE "QuestionType_new" USING ("type"::text::"QuestionType_new");
ALTER TYPE "QuestionType" RENAME TO "QuestionType_old";
ALTER TYPE "QuestionType_new" RENAME TO "QuestionType";
DROP TYPE "public"."QuestionType_old";
COMMIT;

-- AlterTable
ALTER TABLE "Assault" ALTER COLUMN "status" SET DEFAULT 'DRAFT';

-- AlterTable
ALTER TABLE "AssaultResult" DROP COLUMN "territoryContribution",
ADD COLUMN     "outcome" TEXT,
ADD COLUMN     "xp" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "AssaultTopic" ADD COLUMN     "territoryContributionPercentage" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Question" DROP COLUMN "correctAnswer",
ADD COLUMN     "correctAnswer" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "StudentProfile" ADD COLUMN     "capitalUnlocked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "firstLogin" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "capitalUnlocked",
DROP COLUMN "firstLogin";
