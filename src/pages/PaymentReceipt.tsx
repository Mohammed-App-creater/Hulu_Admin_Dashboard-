import { useMemo, useState, type ReactNode } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  HardHat,
  Plus,
  Receipt,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import PaymentTable from '../components/Payment/PaymentTable';
import PaymentModal from '../components/modal/PaymentModal';
import { Payment, PaymentForm } from '@/types';
import { useCreatePayment, usePayments } from '@/hooks/useApi';

export function PaymentManagement() {
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'COMPANY' | 'WORKER'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: fetchedPayments } = usePayments();
  const { mutate: createPayment } = useCreatePayment();

  const payments: Payment[] = useMemo(
    () =>
      Array.isArray(fetchedPayments)
        ? fetchedPayments
        : (fetchedPayments as any)?.data?.items ??
          (fetchedPayments as any)?.items ??
          (fetchedPayments as any)?.data ??
          (fetchedPayments as any)?.payments ??
          [],
    [fetchedPayments]
  );

  const totalAmount = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  const companyPayments = payments.filter(
    (payment) => String(payment.user?.role || '').toUpperCase() === 'COMPANY'
  ).length;
  const workerPayments = payments.filter(
    (payment) => String(payment.user?.role || '').toUpperCase() === 'WORKER'
  ).length;

  const availableStatuses = useMemo(
    () =>
      Array.from(
        new Set(
          payments
            .map((payment) => String(payment.status || '').toUpperCase())
            .filter(Boolean)
        )
      ),
    [payments]
  );

  const filteredPayments = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return payments.filter((payment) => {
      const accountName = String(payment.bank?.accountName || '').toLowerCase();
      const referenceNo = String(payment.referenceNo || '').toLowerCase();
      const role = String(payment.user?.role || '').toUpperCase();
      const status = String(payment.status || '').toUpperCase();

      const matchesSearch =
        !normalizedSearch ||
        accountName.includes(normalizedSearch) ||
        referenceNo.includes(normalizedSearch);

      const matchesRole = roleFilter === 'ALL' || role === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [payments, searchTerm, roleFilter, statusFilter]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / pageSize));
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const paginatedPayments = filteredPayments.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  );
  const startIndex = filteredPayments.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const endIndex = Math.min(safeCurrentPage * pageSize, filteredPayments.length);

  const handleCreatePayment = (data: PaymentForm) => {
    createPayment(data);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">Payment Receipts</h1>
          <p className="text-[#6B82A8]">Track and manage all incoming payment submissions.</p>
        </div>
        <Button
          onClick={() => setModalOpen(true)}
          className="h-auto self-start rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-white hover:bg-[#184f8c] md:self-auto"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Payment
        </Button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Receipts"
          value={payments.length.toLocaleString()}
          icon={<Receipt className="h-4 w-4 text-[#1E5FA8]" />}
          valueClassName="text-[#0F2240]"
        />
        <StatCard
          label="Total Amount"
          value={`$${totalAmount.toLocaleString()}`}
          icon={<DollarSign className="h-4 w-4 text-[#1A7F3C]" />}
          valueClassName="text-[#1A7F3C]"
        />
        <StatCard
          label="Company Payments"
          value={companyPayments.toLocaleString()}
          icon={<Building2 className="h-4 w-4 text-[#1E5FA8]" />}
          valueClassName="text-[#0F2240]"
        />
        <StatCard
          label="Worker Payments"
          value={workerPayments.toLocaleString()}
          icon={<HardHat className="h-4 w-4 text-[#B7770D]" />}
          valueClassName="text-[#0F2240]"
        />
      </section>

      <section className="rounded-[12px] border border-[#D1DCF0] bg-white p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B82A8]" />
              <input
                value={searchTerm}
                onChange={(event) => {
                  setCurrentPage(1);
                  setSearchTerm(event.target.value);
                }}
                placeholder="Search account / reference"
                className="h-10 w-64 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] pl-9 pr-3 text-sm text-[#0F2240] outline-none placeholder:text-[#6B82A8] focus:ring-2 focus:ring-[#C7D9F0]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => {
                setCurrentPage(1);
                setRoleFilter(event.target.value as 'ALL' | 'COMPANY' | 'WORKER');
              }}
              className="h-10 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 text-sm text-[#0F2240] outline-none focus:ring-2 focus:ring-[#C7D9F0]"
            >
              <option value="ALL">All Roles</option>
              <option value="COMPANY">Company</option>
              <option value="WORKER">Worker</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => {
                setCurrentPage(1);
                setStatusFilter(event.target.value);
              }}
              className="h-10 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 text-sm text-[#0F2240] outline-none focus:ring-2 focus:ring-[#C7D9F0]"
            >
              <option value="ALL">All Statuses</option>
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="self-start text-sm text-[#1E5FA8] underline-offset-2 transition hover:underline xl:self-auto"
          >
            Clear
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white">
        <PaymentTable payments={paginatedPayments} rowStartIndex={startIndex - 1} />

        <div className="flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-[#6B82A8]">
            Showing {startIndex} to {endIndex} of {filteredPayments.length} receipts
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={safeCurrentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {getPaginationRange(safeCurrentPage, totalPages).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={
                  page === safeCurrentPage
                    ? 'h-8 w-8 rounded-lg bg-[#1E5FA8] text-sm text-white'
                    : 'h-8 w-8 rounded-lg text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]'
                }
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={safeCurrentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <PaymentModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreatePayment}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  valueClassName,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  valueClassName: string;
}) {
  return (
    <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-5">
      <div className="mb-4 flex items-start justify-between">
        <p className="text-xs uppercase tracking-widest text-[#6B82A8]">{label}</p>
        <div className="rounded-full bg-[#E8F0FB] p-2.5">{icon}</div>
      </div>
      <p className={`text-3xl font-bold ${valueClassName}`}>{value}</p>
    </div>
  );
}

function getPaginationRange(currentPage: number, totalPages: number): number[] {
  const visiblePages = 5;
  let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
  const endPage = Math.min(startPage + visiblePages - 1, totalPages);

  if (endPage - startPage + 1 < visiblePages) {
    startPage = Math.max(endPage - visiblePages + 1, 1);
  }

  return Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index
  );
}
