-- CreateEnum
CREATE TYPE "SettlementStatus" AS ENUM ('PENDING', 'PARTIAL', 'PAID');

-- AlterTable
ALTER TABLE "Stay" ADD COLUMN     "settlementStatus" "SettlementStatus" NOT NULL DEFAULT 'PENDING';
