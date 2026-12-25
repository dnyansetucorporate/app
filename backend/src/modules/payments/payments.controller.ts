import { Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  listPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  getStudentPayments,
  listPendingFees,
  getPendingFeeRows,
  type PendingFeeRow,
} from './payments.service.js';
import { sendExcel, fileDateStamp, type ExcelColumn } from '../../utils/excelExport.js';
import type { AuthRequest } from '../../middleware/auth.middleware.js';

// GET /api/payments
export const list = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const scopedBranch = req.user?.role === 'BRANCH_ADMIN' ? req.user.branchId : undefined;
  const { payments, meta } = await listPayments(req.query as Record<string, unknown>, scopedBranch);
  sendSuccess(res, payments, 'Payments fetched', 200, meta);
});

// GET /api/payments/:id
export const get = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const payment = await getPaymentById(req.params.id as string);
  sendSuccess(res, payment);
});

// POST /api/payments
export const create = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const payment = await createPayment(req.body);
  sendSuccess(res, payment, 'Payment created', 201);
});

// PATCH /api/payments/:id
export const update = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const payment = await updatePayment(req.params.id as string, req.body);
  sendSuccess(res, payment, 'Payment updated');
});

// DELETE /api/payments/:id
export const remove = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  await deletePayment(req.params.id as string);
  sendSuccess(res, null, 'Payment deleted');
});

// GET /api/students/:studentId/payments
export const getStudentPaymentsSummary = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const result = await getStudentPayments(req.params.studentId as string);
  sendSuccess(res, result, 'Student payments fetched');
});

// GET /api/payments/pending-fees
export const pendingFees = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const scopedBranch = req.user?.role === 'BRANCH_ADMIN' ? req.user.branchId : undefined;
  const { rows, summary, meta } = await listPendingFees(req.query as Record<string, unknown>, scopedBranch);
  res.status(200).json({ success: true, message: 'Pending fees fetched', data: rows, summary, meta });
});

const pendingFeeColumns: ExcelColumn<PendingFeeRow>[] = [
  { header: 'Student ID', value: (r) => r.prn, width: 16 },
  { header: 'Student Name', value: (r) => r.studentName, width: 28 },
  { header: 'Phone', value: (r) => r.phone, width: 14 },
  { header: 'Email', value: (r) => r.email, width: 28 },
  { header: 'Course', value: (r) => r.courseName, width: 28 },
  { header: 'Branch', value: (r) => r.branchName, width: 20 },
  { header: 'Course Fee', value: (r) => r.courseFee },
  { header: 'Paid', value: (r) => r.totalPaid },
  { header: 'Balance Due', value: (r) => r.balance, width: 14 },
  { header: 'Installments', value: (r) => r.installments },
  { header: 'Last Payment', value: (r) => r.lastPaymentDate, width: 14 },
  { header: 'Next Installment', value: (r) => r.nextInstallmentDate, width: 16 },
  { header: 'Enrolled On', value: (r) => r.enrolledAt, width: 14 },
];

// GET /api/payments/pending-fees/export
export const exportPendingFees = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const scopedBranch = req.user?.role === 'BRANCH_ADMIN' ? req.user.branchId : undefined;
  const rows = await getPendingFeeRows(req.query as Record<string, unknown>, scopedBranch);
  sendExcel(res, `pending-fees-${fileDateStamp()}.xlsx`, 'Pending Fees', pendingFeeColumns, rows);
});
