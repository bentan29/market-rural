/*
  Warnings:

  - You are about to drop the column `currency` on the `Listing` table. All the data in the column will be lost.
  - You are about to drop the column `currency` on the `Plan` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Listing" DROP COLUMN "currency";

-- AlterTable
ALTER TABLE "Plan" DROP COLUMN "currency";

-- DropEnum
DROP TYPE "Currency";
