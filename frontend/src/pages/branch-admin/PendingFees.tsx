import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Download, IndianRupee, Users, Wallet } from 'lucide-react';
import toast from '@/utils/toastWrapper';
import { cn, formatCurrency, formatDate } from '@/utils/helpers';
import { usePageHeader } from '@/contexts/PageHeaderContext';
import { paymentService } from '@/services/payment.service';
import { courseService } from '@/services/course.service';
import { useSearchDebounce } from '@/hooks/useSearchDebounce';

interface PendingFeeRow {
  enrollmentId: string;
  studentId: string;
  prn: string;
  studentName: string;
  phone: string;
  courseName: string;
  courseFee: number;
  totalPaid: number;
  balance: number;
  installments: number;
  lastPaymentDate: string | null;
  nextInstallmentDate: string | null;
}

const PAGE_SIZE = 10;

const PendingFees: React.FC = () => {
  const navigate = useNavigate();
  const { setPageHeader } = usePageHeader();

  const [rows, setRows] = useState<PendingFeeRow[]>([]);
  const [summary, setSummary] = useState({ students: 0, totalDue: 0 });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [courseId, setCourseId] = useState('');
  const [courses, setCourses] = useState<{ id: string; name: string }[]>([]);

  const { searchInput, setSearchInput, searchTerm } = useSearchDebounce(setCurrentPage);

  useEffect(() => {
    setPageHeader('Pending Fees', 'Students with outstanding course fees.', undefined, false);
  }, [setPageHeader]);

  useEffect(() => {
    courseService
      .list({ limit: 100 })
      .then((res: any) => {
        const list = Array.isArray(res?.data) ? res.data : res?.data?.courses || [];
        setCourses(list.map((c: any) => ({ id: c.id, name: c.name })));
      })
      .catch(() => setCourses([]));
  }, []);

  const filters = () => ({
    search: searchTerm || undefined,
    courseId: courseId || undefined,
  });

  useEffect(() => {
    const fetchRows = async () => {
      setLoading(true);
      try {
        const res: any = await paymentService.listPendingFees({ page: currentPage, limit: PAGE_SIZE, ...filters() });
        setRows(res?.data || []);
        setSummary(res?.summary || { students: 0, totalDue: 0 });
        setTotal(res?.meta?.total || 0);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Failed to load pending fees');
      } finally {
        setLoading(false);
      }
    };
    fetchRows();
  }, [currentPage, searchTerm, courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExport = async () => {
    setExporting(true);
    try {
      await paymentService.exportPendingFees(filters());
    } catch {
      toast.error('Failed to export pending fees');
    } finally {
      setExporting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SummaryCard icon={Users} label="Students with dues" value={String(summary.students)} />
        <SummaryCard icon={Wallet} label="Total outstanding" value={formatCurrency(summary.totalDue)} />
      </div>

      <div className="bg-white rounded-[16px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-hidden border border-[#E2E8F0]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#E2E8F0]">
          <h4 className="text-[18px] font-bold text-[#1A2332]">Pending fees ({total} Students)</h4>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 w-64 px-3 py-2 bg-white border border-[#E2E8F0] rounded-[8px]">
              <Search size={16} className="text-[#64748B]" />
              <input
                type="text"
                placeholder="Search by name, ID, phone, course"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="bg-transparent border-none focus:outline-none text-[14px] w-full text-[#1A2332] placeholder:text-[#64748B]"
              />
            </div>
            <select
              value={courseId}
              onChange={(e) => { setCourseId(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[14px] text-[#1A2332] bg-white focus:outline-none"
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button
              onClick={handleExport}
              disabled={exporting || total === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#0A3D4D] text-white text-[14px] font-medium hover:opacity-90 disabled:opacity-50 transition"
            >
              <Download size={16} />
              {exporting ? 'Exporting…' : 'Export to Excel'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#4DB8CA] text-white text-[14px]">
              <tr>
                <th className="py-4 px-6 font-medium whitespace-nowrap">Sr. No</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap">Student ID</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap">Student Name</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap">Phone No</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap">Course</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap text-right">Course Fee</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap text-right">Paid</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap text-right">Balance Due</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap">Next Installment</th>
                <th className="py-4 px-6 font-medium whitespace-nowrap text-center">Action</th>
              </tr>
            </thead>
            <tbody className="text-[14px] text-[#1A2332]">
              {loading ? (
                <tr><td colSpan={10} className="py-10 text-center text-[#64748B]">Loading…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={10} className="py-10 text-center text-[#64748B]">No pending fees 🎉</td></tr>
              ) : (
                rows.map((r, i) => {
                  const overdue = r.nextInstallmentDate && new Date(r.nextInstallmentDate) < new Date();
                  return (
                    <tr key={r.enrollmentId} className="border-b border-[#E2E8F0] hover:bg-gray-50">
                      <td className="py-4 px-6">{(currentPage - 1) * PAGE_SIZE + i + 1}</td>
                      <td className="py-4 px-6 whitespace-nowrap">{r.prn}</td>
                      <td className="py-4 px-6 whitespace-nowrap font-medium">{r.studentName}</td>
                      <td className="py-4 px-6 whitespace-nowrap">{r.phone}</td>
                      <td className="py-4 px-6">{r.courseName}</td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">{formatCurrency(r.courseFee)}</td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">{formatCurrency(r.totalPaid)}</td>
                      <td className="py-4 px-6 text-right whitespace-nowrap font-semibold text-red-600">{formatCurrency(r.balance)}</td>
                      <td className={cn('py-4 px-6 whitespace-nowrap', overdue && 'text-red-600 font-medium')}>
                        {r.nextInstallmentDate ? formatDate(r.nextInstallmentDate) : '—'}
                        {overdue && ' (overdue)'}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => navigate(`/branch-admin/payments/create?enrollmentId=${r.enrollmentId}`)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border border-[#0A3D4D] text-[#0A3D4D] text-[13px] font-medium hover:bg-[#0A3D4D] hover:text-white transition"
                        >
                          <IndianRupee size={14} />
                          Collect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {total > PAGE_SIZE && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-[#E2E8F0] bg-white">
            <span className="text-[14px] text-[#64748B]">Page {currentPage} of {totalPages}</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 flex items-center justify-center rounded border border-[#E2E8F0] text-[#64748B] bg-white hover:bg-gray-50 disabled:opacity-40"
              >
                {'<'}
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="w-8 h-8 flex items-center justify-center rounded border border-[#E2E8F0] text-[#64748B] bg-white hover:bg-gray-50 disabled:opacity-40"
              >
                {'>'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const SummaryCard: React.FC<{ icon: React.ElementType; label: string; value: string }> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-4 bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_2px_12px_rgba(0,0,0,0.04)] px-6 py-5">
    <div className="w-11 h-11 rounded-full bg-[#E6F6F9] flex items-center justify-center text-[#0A3D4D]">
      <Icon size={20} />
    </div>
    <div>
      <p className="text-[13px] text-[#64748B]">{label}</p>
      <p className="text-[22px] font-bold text-[#1A2332]">{value}</p>
    </div>
  </div>
);

export default PendingFees;
