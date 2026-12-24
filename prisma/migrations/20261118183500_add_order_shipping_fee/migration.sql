-- AlterTable
ALTER TABLE "Order" ADD COLUMN "shippingFee" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN "shippingFeeDescription" TEXT;
