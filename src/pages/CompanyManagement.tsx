import {
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CompanyTable } from '../components/Company/CompanyTable';
import { UserDetails } from '../components/UserDetails';
import { useCompanies, useCreateCompany } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useEffect, useState } from 'react';
import { Company, CompanyFilters, CreateCompanyForm, EditCompanyForm } from '@/types';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import CompanyRegisterModal from '@/components/modal/companyModal';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  YAxis,
} from 'recharts';

const growthAnalyticsData = [
  { v: 30 },
  { v: 45 },
  { v: 55 },
  { v: 70 },
  { v: 90 },
];

export function CompanyManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(true);
  const {
    selectedUser,
    setSelectedUser,
    setCompanies,
    companyFilters,
    setCompanyFilters,
  } = useAdminStore();

  const [visible, setVisible] = useState(false);
  const { mutate: createCompany, isPending: isCreating } = useCreateCompany();

  const { data: companies, isLoading } = useCompanies(companyFilters);

  const companiesData = companies as Company[];

  useEffect(() => {
    if (companiesData) {
      setCompanies(companiesData);
    }
  }, [companiesData, setCompanies]);

  const LIMIT = 10;
  const totalPages = Math.ceil((companiesData?.length || 0) / LIMIT);
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), Math.max(totalPages, 1));

  const paginatedCompanies = companiesData?.slice(
    (safeCurrentPage - 1) * LIMIT,
    safeCurrentPage * LIMIT
  );

  const endIndex = Math.min(safeCurrentPage * LIMIT, companiesData?.length || 0);

  useEffect(() => {
    setCurrentPage(1);
  }, [companyFilters]);

  // onSubmit
  const handleOnSubmit = (data: CreateCompanyForm | EditCompanyForm) => {
    const createData = data as CreateCompanyForm;

    createCompany(createData);
    setVisible(false);
  };

  const companyCount = companiesData?.length || 0;
  const pendingVerificationCount = (companiesData ?? []).filter(
    (company) => getCompanyVerification(company).toLowerCase() === 'pending'
  ).length;

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-5xl font-bold text-[#0F2240]">Company Management</h1>
          <p className="mt-1 text-[#6B82A8]">
            Manage company profiles, verification documents, and related activities.
          </p>
        </div>
        <Button
          onClick={() => setVisible(true)}
          className="h-auto self-start rounded-lg bg-[#1E5FA8] px-5 py-2.5 font-medium text-white hover:bg-[#184f8c] md:self-auto"
        >
          <Plus className="h-4 w-4" /> Add Company
        </Button>
      </div>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.95fr)_minmax(0,1fr)]">
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B82A8]">
              Growth Analytics
            </p>
            <p className="text-sm font-medium text-[#1E5FA8]">This Month ↗</p>
          </div>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid flex-1 grid-cols-2 gap-6">
              <div>
                <p className="text-4xl font-bold text-[#0F2240]">1,284</p>
                <p className="mt-1 text-sm text-[#6B82A8]">Active Partnerships</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-[#0F2240]">+14.2%</p>
                <p className="mt-1 text-sm text-[#6B82A8]">Retention Rate</p>
              </div>
            </div>
            <div className="h-[100px] w-full lg:w-[50%]">
              <ResponsiveContainer width="100%" height={100}>
                <BarChart data={growthAnalyticsData} margin={{ top: 6, left: 0, right: 0, bottom: 0 }}>
                  <YAxis domain={[0, 100]} hide />
                  <Bar dataKey="v" barSize={28} radius={[6, 6, 0, 0]}>
                    {growthAnalyticsData.map((entry, index) => (
                      <Cell
                        key={`${entry.v}-${index}`}
                        fill={index === 4 ? '#1E5FA8' : '#C7D9F0'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="rounded-[12px] bg-[#1E5FA8] p-6">
          <ShieldCheck className="h-7 w-7 text-white/70" />
          <h2 className="mt-4 text-xl font-semibold text-white">Verification Queue</h2>
          <p className="mt-3 text-5xl font-bold text-white">{pendingVerificationCount}</p>
          <p className="mt-2 text-sm text-white/70">
            Companies awaiting document review
          </p>
          <button
            type="button"
            className="mt-4 inline-block text-sm text-white underline-offset-2 transition hover:underline"
            onClick={() => {
              setCurrentPage(1);
              setShowFilters(true);
              setCompanyFilters({ ...companyFilters, verification: 'PENDING' });
            }}
          >
            View all pending →
          </button>
        </div>
      </section>

      <section>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-xl font-semibold text-[#0F2240]">Partner Directory</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D1DCF0] px-4 py-2 text-sm text-[#0F2240] transition-colors hover:bg-[#F7F9FC]"
            >
              <Filter className="h-4 w-4 text-[#6B82A8]" />
              Filter
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-[#D1DCF0] px-4 py-2 text-sm text-[#0F2240] transition-colors hover:bg-[#F7F9FC]"
              onClick={() => {
                // placeholder action to mirror reference control
              }}
            >
              <Download className="h-4 w-4 text-[#6B82A8]" />
              Export
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-3 rounded-[12px] border border-[#D1DCF0] bg-white p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B82A8]" />
                  <Input
                    value={String(companyFilters.q ?? '')}
                    onChange={(event) => {
                      setCurrentPage(1);
                      setCompanyFilters({
                        ...companyFilters,
                        q: event.target.value || undefined,
                      });
                    }}
                    placeholder="Search name/email"
                    className="h-10 w-64 border-[#D1DCF0] bg-[#F0F4FA] pl-9 text-[#0F2240] placeholder:text-[#6B82A8] focus-visible:ring-[#C7D9F0]"
                  />
                </div>
                <Select
                  value={(companyFilters.status as string | undefined) || 'ALL'}
                  onValueChange={(value) => {
                    setCurrentPage(1);
                    setCompanyFilters({
                      ...companyFilters,
                      status:
                        value === 'ALL'
                          ? undefined
                          : (value as CompanyFilters['status']),
                    });
                  }}
                >
                  <SelectTrigger className="h-10 w-[160px] border-[#D1DCF0] bg-[#F0F4FA] text-[#0F2240] focus:ring-[#C7D9F0]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Status</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={
                    (companyFilters.verification as string | undefined) ||
                    (companyFilters.verificationStatus as string | undefined) ||
                    'ALL'
                  }
                  onValueChange={(value) => {
                    setCurrentPage(1);
                    setCompanyFilters({
                      ...companyFilters,
                      verification:
                        value === 'ALL'
                          ? undefined
                          : (value as CompanyFilters['verification']),
                    });
                  }}
                >
                  <SelectTrigger className="h-10 w-[180px] border-[#D1DCF0] bg-[#F0F4FA] text-[#0F2240] focus:ring-[#C7D9F0]">
                    <SelectValue placeholder="Verification" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Verification</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={String(companyFilters.location ?? '')}
                  onChange={(event) => {
                    setCurrentPage(1);
                    setCompanyFilters({
                      ...companyFilters,
                      location: event.target.value || undefined,
                    });
                  }}
                  placeholder="Industry/Location"
                  className="h-10 w-56 border-[#D1DCF0] bg-[#F0F4FA] text-[#0F2240] placeholder:text-[#6B82A8] focus-visible:ring-[#C7D9F0]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrentPage(1);
                  setCompanyFilters({});
                }}
                className="self-start text-sm font-medium text-[#6B82A8] transition-colors hover:text-[#1E5FA8] xl:self-auto"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}

        <div className="mt-3 overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white">
          <CompanyTable companies={paginatedCompanies} isLoading={isLoading} />
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-[#6B82A8]">
              Showing {endIndex} of {companyCount} partners
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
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
                      ? 'h-9 w-9 rounded-lg bg-[#1E5FA8] text-sm text-white'
                      : 'h-9 w-9 rounded-lg text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]'
                  }
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={safeCurrentPage === totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      <UserDetails
        user={selectedUser}
        open={!!selectedUser}
        onClose={() => setSelectedUser(null)}
      />

      <CompanyRegisterModal
        visible={visible}
        onClose={() => setVisible(false)}
        onSubmit={handleOnSubmit}
        isCreating={isCreating}
        mode="register"
      />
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

function getCompanyVerification(company: Company): string {
  const dynamicCompany = company as Company & Record<string, unknown>;

  const candidate =
    (typeof dynamicCompany.verificationStatus === 'string'
      ? dynamicCompany.verificationStatus
      : null) ??
    (typeof dynamicCompany.verification === 'string'
      ? dynamicCompany.verification
      : null) ??
    company.user?.verification;

  return candidate?.trim() || 'PENDING';
}
