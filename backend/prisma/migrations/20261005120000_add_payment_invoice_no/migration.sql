-- AlterTable: Payment invoice number (per-branch sequential, e.g. INV/10254/2026/0001)
ALTER TABLE "payments" ADD COLUMN "invoiceNo" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "payments_invoiceNo_key" ON "payments"("invoiceNo");
