/*
  Warnings:

  - You are about to drop the column `avatarUrl` on the `Seller` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Plan" ADD COLUMN     "allowsBanner" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Seller" DROP COLUMN "avatarUrl",
ADD COLUMN     "bannerPublicId" TEXT,
ADD COLUMN     "logoPublicId" TEXT;
