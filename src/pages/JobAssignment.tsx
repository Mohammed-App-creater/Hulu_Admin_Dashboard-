import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Flag,
  User,
  Zap,
} from 'lucide-react';
import {
  useAssignmentApproval,
  useAssignmentRejection,
  useAssignJob,
  useCompanies,
  useJobAssignments,
  useJobs,
  useWorkers,
} from '../hooks/useApi';
import { Assignment, Company, Job, WorkerEntity } from '@/types';
import { useAdminStore } from '@/stores/adminStore';
import { format } from 'date-fns';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';

const performanceData = [45, 62, 38, 71, 55, 80, 43, 68, 52, 75, 40, 85].map(
  (value, index) => ({
    value,
    id: `slot-${index}`,
  })
);

export function JobAssignmentPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [assignModal, setAssignModal] = useState(false);
  const [assignedWorkerId, setAssignedWorkerId] = useState('');
  const [assignedJobId, setAssignedJobId] = useState('');

  const { setAssignmentFilters, assignmentFilters, selectedJob, selectedWorker } =
    useAdminStore();

  const { data: assignmentsData, isLoading } = useJobAssignments(assignmentFilters);
  const { mutateAsync: assignJob, isPending: isAssignPending } = useAssignJob();
  const { data: jobsData } = useJobs();
  const { data: workerData } = useWorkers();
  const { data: companyData } = useCompanies();
  const { mutateAsync: approveAssignment, isPending: isApproveAssign } =
    useAssignmentApproval();
  const { mutateAsync: rejectAssignment, isPending: isRejectAssign } =
    useAssignmentRejection();

  const jobs = (jobsData as Job[]) || [];
  const workers = (workerData as WorkerEntity[]) || [];
  const companies = (companyData as Company[]) || [];

  const assignments: Assignment[] = Array.isArray(assignmentsData)
    ? assignmentsData
    : (assignmentsData as any)?.items ??
      (assignmentsData as any)?.data ??
      (assignmentsData as any)?.assignments ??
      [];

  const perPage = 10;
  const totalPages = Math.max(1, Math.ceil(assignments.length / perPage));
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedAssignments = useMemo(() => {
    const start = (safeCurrentPage - 1) * perPage;
    return assignments.slice(start, start + perPage);
  }, [assignments, safeCurrentPage]);

  const startIndex = assignments.length === 0 ? 0 : (safeCurrentPage - 1) * perPage + 1;
  const endIndex = Math.min(safeCurrentPage * perPage, assignments.length);
  const activeWorkerId = assignedWorkerId || selectedWorker?.id || '';
  const activeJobId = assignedJobId || selectedJob?.id || '';

  useEffect(() => {
    setCurrentPage(1);
  }, [assignmentFilters]);

  const handleAssignJob = () => {
    assignJob({
      jobId: activeJobId,
      workerId: activeWorkerId,
    });

    setAssignModal(false);
    setAssignedWorkerId('');
    setAssignedJobId('');
  };

  const clearFilters = () => {
    setCurrentPage(1);
    setAssignmentFilters({});
  };

  const handleApprove = (id: string) => {
    approveAssignment(id);
  };

  const handleReject = (id: string) => {
    rejectAssignment(id);
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div>
        <h1 className="text-5xl font-bold text-[#0F2240]">Job Assignment</h1>
        <p className="mt-1 text-[#6B82A8]">
          Monitor, approve, and manage tactical job distribution across the
          operational landscape.
        </p>
      </div>

      <section className="rounded-[12px] border border-[#D1DCF0] bg-white p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <PillSelect
              icon={<Briefcase className="h-4 w-4 text-[#6B82A8]" />}
              placeholder="Job Type"
              value={assignmentFilters.jobId ?? ''}
              onValueChange={(value) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  jobId: value === 'ALL' ? undefined : value,
                })
              }
              options={[
                { value: 'ALL', label: 'All Jobs' },
                ...jobs.map((job) => ({ value: job.id, label: getJobTitle(job) })),
              ]}
            />
            <PillSelect
              icon={<User className="h-4 w-4 text-[#6B82A8]" />}
              placeholder="Worker"
              value={assignmentFilters.workerId ?? ''}
              onValueChange={(value) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  workerId: value === 'ALL' ? undefined : value,
                })
              }
              options={[
                { value: 'ALL', label: 'All Workers' },
                ...workers.map((worker) => ({
                  value: worker.id,
                  label: worker.user?.fullName || 'Worker',
                })),
              ]}
            />
            <PillSelect
              icon={<Building2 className="h-4 w-4 text-[#6B82A8]" />}
              placeholder="Company"
              value={assignmentFilters.companyId ?? ''}
              onValueChange={(value) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  companyId: value === 'ALL' ? undefined : value,
                })
              }
              options={[
                { value: 'ALL', label: 'All Companies' },
                ...companies.map((company) => ({
                  value: company.id,
                  label: company.user?.fullName || 'Company',
                })),
              ]}
            />
            <PillSelect
              icon={<Flag className="h-4 w-4 text-[#6B82A8]" />}
              placeholder="Status"
              value={assignmentFilters.status ?? ''}
              onValueChange={(value) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  status:
                    value === 'ALL'
                      ? undefined
                      : (value as 'PENDING' | 'APPROVED' | 'REJECTED'),
                })
              }
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'REJECTED', label: 'Rejected' },
              ]}
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-[#1E5FA8] underline-offset-2 transition hover:underline"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() => setAssignModal(true)}
              className="rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#163F72]"
            >
              Assign New Job
            </button>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#D1DCF0] bg-[#F7F9FC]">
                {['WORKER', 'JOB TITLE', 'COMPANY', 'STATUS', 'ASSIGNED AT', 'APPROVAL'].map(
                  (header) => (
                    <th
                      key={header}
                      className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]"
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#6B82A8]">
                    Loading assignments...
                  </td>
                </tr>
              )}
              {!isLoading && paginatedAssignments.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#6B82A8]">
                    No assignments found.
                  </td>
                </tr>
              )}
              {!isLoading &&
                paginatedAssignments.map((assignment) => {
                  const workerName = getWorkerName(assignment);
                  const workerRole = getWorkerRole(assignment);
                  const jobTitle = getAssignmentJobTitle(assignment);
                  const companyName = getAssignmentCompany(assignment);
                  const status = getAssignmentStatus(assignment);
                  const approvalStatus = getAdminApprovalStatus(assignment);
                  const assignedAt = getAssignedAt(assignment);
                  const initials = getInitials(workerName);

                  return (
                    <tr
                      key={assignment.id}
                      className="border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white"
                            style={{
                              backgroundColor:
                                avatarPalette[getHash(workerName) % avatarPalette.length],
                            }}
                          >
                            {initials}
                          </div>
                          <div>
                            <p className="font-semibold text-[#0F2240]">{workerName}</p>
                            <p className="text-xs text-[#6B82A8]">{workerRole}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#0F2240]">{jobTitle}</td>
                      <td className="px-6 py-4 text-[#0F2240]">{companyName}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${getStatusTone(
                            status
                          )}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-[#0F2240]">{assignedAt}</td>
                      <td className="px-6 py-4">
                        {approvalStatus === 'PENDING' ? (
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleReject(assignment.id)}
                              disabled={isRejectAssign}
                              className="rounded-lg border border-[#D1DCF0] px-4 py-1.5 text-xs font-medium text-[#0F2240] transition hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApprove(assignment.id)}
                              disabled={isApproveAssign}
                              className="rounded-lg bg-[#1E5FA8] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#163F72] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Approve
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#6B82A8]">{approvalStatus}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-[#6B82A8]">
              Showing {startIndex} to {endIndex} of {assignments.length} assignments
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D1DCF0] text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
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
                      : 'h-9 w-9 rounded-lg border border-[#D1DCF0] text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]'
                  }
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D1DCF0] text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={safeCurrentPage === totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-6">
          <h3 className="text-lg font-semibold text-[#0F2240]">System Performance Overview</h3>
          <p className="mt-1 text-sm text-[#6B82A8]">
            Average assignment processing time: 14.2 minutes
          </p>
          <div className="mt-5 w-full" style={{ height: 160 }}>
            <ResponsiveContainer width="99%" height={160}>
              <BarChart data={performanceData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <XAxis hide />
                <YAxis domain={[0, 100]} hide />
                <Bar dataKey="value" barSize={18} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {performanceData.map((entry, index) => (
                    <Cell
                      key={entry.id}
                      fill={index % 2 === 0 ? '#1E5FA8' : '#C7D9F0'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[12px] bg-[#1E5FA8] p-6">
          <Zap className="h-8 w-8 text-white" />
          <h3 className="mt-3 text-2xl font-bold text-white">Fast Assign</h3>
          <p className="mt-2 text-sm text-white/70">
            Let our system suggest the most optimal worker based on proximity and
            skill set.
          </p>
          <button
            type="button"
            onClick={() => setAssignModal(true)}
            className="mt-4 w-full rounded-lg border border-white/40 px-4 py-2.5 text-center text-sm text-white transition hover:bg-white/10"
          >
            Start Intelligent Matching
          </button>
        </div>
      </section>

      <Dialog open={assignModal} onOpenChange={() => setAssignModal(false)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Assign Job</DialogTitle>
          </DialogHeader>

          <div className="mt-2 space-y-4">
            <div>
              <Label htmlFor="worker">Select Worker</Label>
              <Select
                value={activeWorkerId}
                onValueChange={(value) => setAssignedWorkerId(value)}
              >
                <SelectTrigger id="worker" className="w-full">
                  <SelectValue placeholder="Select a worker" />
                </SelectTrigger>
                <SelectContent>
                  {workers.map((worker) => (
                    <SelectItem key={worker.id} value={worker.id}>
                      {worker.user.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="job">Select Job</Label>
              <Select
                value={activeJobId}
                onValueChange={(value) => setAssignedJobId(value)}
              >
                <SelectTrigger id="job" className="w-full">
                  <SelectValue placeholder="Select a job" />
                </SelectTrigger>
                <SelectContent>
                  {jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id}>
                      {getJobTitle(job)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button
              onClick={handleAssignJob}
              disabled={isAssignPending || !activeWorkerId || !activeJobId}
              className="w-full"
            >
              {isAssignPending ? 'Assigning...' : 'Assign Job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PillSelect({
  icon,
  placeholder,
  value,
  onValueChange,
  options,
}: {
  icon: ReactNode;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value || 'ALL'} onValueChange={onValueChange}>
      <SelectTrigger className="h-auto rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-4 py-2 text-sm text-[#0F2240] hover:bg-[#E8F0FB]">
        <span className="flex items-center gap-2">
          {icon}
          <SelectValue placeholder={placeholder} />
        </span>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];

function getWorkerName(assignment: Assignment): string {
  const dynamicAssignment = assignment as Assignment & Record<string, unknown>;
  const worker = dynamicAssignment.worker as unknown as Record<string, unknown> | undefined;
  const workerUser =
    worker && typeof worker.user === 'object'
      ? (worker.user as Record<string, unknown>)
      : null;

  const candidate =
    (typeof workerUser?.fullName === 'string' ? workerUser.fullName : null) ??
    (typeof worker?.fullName === 'string' ? worker.fullName : null) ??
    (typeof assignment.workerId === 'string' ? assignment.workerId : null);

  return candidate?.trim() || 'Unknown Worker';
}

function getWorkerRole(assignment: Assignment): string {
  const dynamicAssignment = assignment as Assignment & Record<string, unknown>;
  const worker = dynamicAssignment.worker as unknown as Record<string, unknown> | undefined;

  const candidate =
    (typeof worker?.trade === 'string' ? worker.trade : null) ??
    (typeof worker?.role === 'string' ? worker.role : null);

  return candidate?.trim() || 'Worker';
}

function getAssignmentJobTitle(assignment: Assignment): string {
  const dynamicAssignment = assignment as Assignment & Record<string, unknown>;
  const job = dynamicAssignment.job as unknown as Record<string, unknown> | undefined;

  const candidate =
    (typeof job?.title === 'string' ? job.title : null) ??
    (typeof dynamicAssignment.jobTitle === 'string'
      ? dynamicAssignment.jobTitle
      : null) ??
    (typeof assignment.jobId === 'string' ? assignment.jobId : null);

  return candidate?.trim() || 'Untitled Job';
}

function getAssignmentCompany(assignment: Assignment): string {
  const dynamicAssignment = assignment as Assignment & Record<string, unknown>;
  const assignmentCompany = dynamicAssignment.company as Record<string, unknown> | undefined;
  const job = dynamicAssignment.job as unknown as Record<string, unknown> | undefined;
  const jobCompany = job?.company as Record<string, unknown> | undefined;
  const jobCompanyUser =
    jobCompany && typeof jobCompany.user === 'object'
      ? (jobCompany.user as Record<string, unknown>)
      : null;

  const candidate =
    (typeof assignmentCompany?.name === 'string' ? assignmentCompany.name : null) ??
    (typeof jobCompany?.name === 'string' ? jobCompany.name : null) ??
    (typeof jobCompanyUser?.fullName === 'string' ? jobCompanyUser.fullName : null);

  return candidate?.trim() || 'Unknown';
}

function getAssignmentStatus(assignment: Assignment): string {
  const dynamicAssignment = assignment as Assignment & Record<string, unknown>;
  const statusCandidate =
    (typeof dynamicAssignment.status === 'string' ? dynamicAssignment.status : null) ??
    (typeof dynamicAssignment.assignmentStatus === 'string'
      ? dynamicAssignment.assignmentStatus
      : null);

  return (statusCandidate?.trim() || 'PENDING').toUpperCase();
}

function getAdminApprovalStatus(assignment: Assignment): string {
  const dynamicAssignment = assignment as Assignment & Record<string, unknown>;
  const candidate =
    (typeof dynamicAssignment.adminApproval === 'string'
      ? dynamicAssignment.adminApproval
      : null) ??
    (typeof dynamicAssignment.adminApproved === 'string'
      ? dynamicAssignment.adminApproved
      : null);

  return (candidate?.trim() || 'PENDING').toUpperCase();
}

function getAssignedAt(assignment: Assignment): string {
  const dynamicAssignment = assignment as Assignment & Record<string, unknown>;
  const candidate =
    (typeof dynamicAssignment.appliedAt === 'string' ? dynamicAssignment.appliedAt : null) ??
    (typeof dynamicAssignment.assignedAt === 'string'
      ? dynamicAssignment.assignedAt
      : null) ??
    (typeof dynamicAssignment.createdAt === 'string' ? dynamicAssignment.createdAt : null);

  if (!candidate) {
    return '—';
  }

  const parsedDate = new Date(candidate);
  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return format(parsedDate, 'MMM dd, yyyy • HH:mm');
}

function getStatusTone(status: string): string {
  if (status === 'ASSIGNED') {
    return 'bg-[#E8F0FB] text-[#1E5FA8]';
  }

  if (status === 'DRAFT') {
    return 'bg-[#F0F0F0] text-[#6B82A8]';
  }

  if (status === 'APPROVED' || status === 'ACCEPTED') {
    return 'bg-[#E6F4EA] text-[#1A7F3C]';
  }

  return 'bg-[#FEF9E7] text-[#B7770D]';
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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'WK';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function getHash(value: string): number {
  return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function getJobTitle(job: Job): string {
  const dynamicJob = job as Job & Record<string, unknown>;
  const candidate =
    (typeof dynamicJob.title === 'string' ? dynamicJob.title : null) ??
    (typeof dynamicJob.name === 'string' ? dynamicJob.name : null);

  return candidate?.trim() || 'Job';
}
