/*
  Warnings:

  - You are about to drop the column `phone` on the `Inquiry` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `Seller` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Inquiry" DROP COLUMN "phone",
ADD COLUMN     "whatsapp" TEXT;

-- AlterTable
ALTER TABLE "Seller" DROP COLUMN "phone";
