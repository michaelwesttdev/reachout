/*
  Warnings:

  - Added the required column `category` to the `Story` table without a default value. This is not possible if the table is not empty.
  - Added the required column `emoji` to the `Story` table without a default value. This is not possible if the table is not empty.
  - Added the required column `likes` to the `Story` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."Category" AS ENUM ('Success', 'Ongoing');

-- AlterTable
ALTER TABLE "public"."Story" ADD COLUMN     "category" "public"."Category" NOT NULL,
ADD COLUMN     "emoji" TEXT NOT NULL,
ADD COLUMN     "likes" INTEGER NOT NULL;
