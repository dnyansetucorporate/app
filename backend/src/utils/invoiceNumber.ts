import { prisma } from '../config/prisma.js';

/**
 * Builds the per-branch / per-year prefix for a payment invoice number.
 * Format: INV/<branchCode>/<year>/
 */
export const buildInvoiceNoPrefix = (branchCode: string, date: Date): string =>
  `INV/${branchCode}/${date.getFullYear()}/`;

/**
 * Generates the next sequential invoice number for a branch in a given year,
 * e.g. `INV/10254/2026/0001`.
 *
 * The sequence is the highest number already issued for the same branch + year,
 * plus one. Using the max (not a count) means deleted payments leave a gap
 * instead of causing a collision, and numbers are never reused.
 * Callers should create the payment inside a retry loop so that the unique
 * constraint on `invoiceNo` resolves any race conditions.
 */
export const generateInvoiceNo = async (
  branchId: string,
  date: Date = new Date(),
  client: { branch: any; payment: any } = prisma,
): Promise<string> => {
  const branch = await client.branch.findUnique({
    where: { id: branchId },
    select: { branchCode: true },
  });
  const branchCode = branch?.branchCode ?? 'XXXXX';
  const prefix = buildInvoiceNoPrefix(branchCode, date);

  // Parse numerically rather than sorting strings, so 10000 ranks above 9999.
  const issued: { invoiceNo: string | null }[] = await client.payment.findMany({
    where: { invoiceNo: { startsWith: prefix } },
    select: { invoiceNo: true },
  });
  const highest = issued.reduce((max, { invoiceNo }) => {
    const n = Number.parseInt((invoiceNo ?? '').slice(prefix.length), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);

  const seq = String(highest + 1).padStart(4, '0');
  return `${prefix}${seq}`;
};
