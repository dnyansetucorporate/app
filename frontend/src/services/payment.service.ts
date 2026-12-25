import api from './api';
import { downloadFile, todayStamp } from '@/utils/download';

export const paymentService = {
  list: async (params?: any) => {
    return api.get('/payments', { params });
  },

  getById: async (id: string) => {
    return api.get(`/payments/${id}`);
  },

  create: async (data: any) => {
    return api.post('/payments', data);
  },

  update: async (id: string, data: any) => {
    return api.patch(`/payments/${id}`, data);
  },

  remove: async (id: string) => {
    return api.delete(`/payments/${id}`);
  },

  getStudentPayments: async (studentId: string) => {
    return api.get(`/payments/student/${studentId}/summary`);
  },

  listPendingFees: async (params?: any) => {
    return api.get('/payments/pending-fees', { params });
  },

  exportPendingFees: async (params?: any) => {
    return downloadFile('/payments/pending-fees/export', `pending-fees-${todayStamp()}.xlsx`, params);
  },

  getStudentPaymentSummary: async (studentId: string) => {
    return api.get(`/students/${studentId}/payments/summary`);
  },
};
