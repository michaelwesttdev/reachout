/*
  Warnings:

  - Added the required column `hours` to the `HelpCenter` table without a default value. This is not possible if the table is not empty.
  - Added the required column `rating` to the `HelpCenter` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `HelpCenter` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."HelpCenterType" AS ENUM ('Clinic', 'Hotline', 'Rehab', 'Counseling');

-- AlterTable
ALTER TABLE "public"."HelpCenter" ADD COLUMN     "hours" TEXT NOT NULL,
ADD COLUMN     "rating" INTEGER NOT NULL,
ADD COLUMN     "type" "public"."HelpCenterType" NOT NULL,
ALTER COLUMN "latitude" DROP NOT NULL,
ALTER COLUMN "longitude" DROP NOT NULL;
