import {
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JobTable } from '../components/Jobs/JobTable';
import { useAssignJob, useCreateJob, useJobs, useWorkers } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useEffect, useMemo, useState } from 'react';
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

import JobDialog from '@/components/modal/JobModal';
import { CreateJobForm, Job, JobFilters, WorkerEntity } from '@/types';
import { FilterOption, GenericFiltersUI } from '@/components/GenericFiltersUi';

export function JobManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [visible, setVisible] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const { jobFilters, setJobFilters, selectedJob, selectedWorker } = useAdminStore();
  const [assignModal, setAssignModal] = useState(false);
  const [assignedWorkerId, setAssignedWorkerId] = useState('');
  const [assignedJobId, setAssignedJobId] = useState('');

  const { mutateAsync: assignJob, isPending: isAssignPending } = useAssignJob();
  const { mutate: createJob, isPending } = useCreateJob();
  const { data: jobsData, isLoading, error } = useJobs(jobFilters);
  const { data: workerData } = useWorkers();

  const jobs = (jobsData as Job[]) || [];
  const workers = (workerData as WorkerEntity[]) || [];

  const jobsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(jobs.length / jobsPerPage));
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedJobs = useMemo(() => {
    const start = (safeCurrentPage - 1) * jobsPerPage;
    return jobs.slice(start, start + jobsPerPage);
  }, [jobs, safeCurrentPage]);

  const shownCount = Math.min(safeCurrentPage * jobsPerPage, jobs.length);

  const handleAssignJob = () => {
    assignJob({
      jobId: assignedJobId,
      workerId: assignedWorkerId,
    });
    setAssignModal(false);
  };

  const onSubmit = (data: CreateJobForm) => {
    createJob(data);
    setVisible(false);
  };

  const jobFilterOptions: FilterOption[] = [
    {
      key: 'jobType',
      label: 'Job Type',
      type: 'select',
      options: ['Full-time', 'Part-time', 'Remote', 'Hybrid'],
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['ACTIVE', 'CLOSED', 'IN_PROGRESS', 'CANCELLED', 'DRAFT'],
    },
    {
      key: 'jobLocation',
      label: 'Location',
      type: 'search',
    },
    {
      key: 'requiredSkill',
      label: 'Required Skill',
      type: 'search',
    },
    {
      key: 'startDate',
      label: 'Start Date',
      type: 'date',
    },
    {
      key: 'duration',
      label: 'Duration',
      type: 'date',
    },
  ];

  useEffect(() => {
    setCurrentPage(1);
  }, [jobFilters]);

  const handleTabFilter = (tab: 'ALL' | 'ACTIVE' | 'DRAFT') => {
    setCurrentPage(1);
    if (tab === 'ALL') {
      setJobFilters({ ...jobFilters, status: undefined });
      return;
    }

    setJobFilters({
      ...jobFilters,
      status: tab,
    });
  };

  const selectedTab: 'ALL' | 'ACTIVE' | 'DRAFT' =
    String(jobFilters.status || '').toUpperCase() === 'ACTIVE'
      ? 'ACTIVE'
      : String(jobFilters.status || '').toUpperCase() === 'DRAFT'
      ? 'DRAFT'
      : 'ALL';

  if (error) {
    return (
      <div className="space-y-6 overflow-x-hidden">
        <div>
          <h1 className="text-5xl font-bold text-[#0F2240]">Job Management</h1>
          <p className="mt-1 text-[#6B82A8]">
            Oversee and optimize your organization's technical recruitment pipeline.
          </p>
        </div>
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-8 text-center">
          <h3 className="text-lg font-semibold text-destructive">Error Loading Jobs</h3>
          <p className="mt-2 text-[#6B82A8]">
            There was an error loading the job data. Please try again later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-5xl font-bold text-[#0F2240]">Job Management</h1>
          <p className="mt-1 text-[#6B82A8]">
            Oversee and optimize your organization's technical recruitment pipeline.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setAssignModal(true)}
            className="rounded-lg border border-[#D1DCF0] px-4 py-2 text-[#0F2240] hover:bg-[#F7F9FC]"
          >
            <CheckCircle size={12} />
            Assign Job
          </Button>
          <Button
            onClick={() => setVisible(true)}
            className="h-auto rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-white hover:bg-[#184f8c]"
          >
            <Plus className="mr-1 h-4 w-4" />
            Create Job
          </Button>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-6">
          <div className="flex items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6B82A8]">
                Active Pipeline
              </p>
              <p className="mt-3 text-6xl font-bold text-[#0F2240]">{jobs.length}</p>
              <p className="mt-3 max-w-xs text-sm text-[#6B82A8]">
                You have {jobs.length} active job postings receiving an average of 42
                applications per week. Performance is up 12% from last quarter.
              </p>
            </div>
            <TrendingUp className="h-20 w-20 text-[#D1DCF0]" />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-[12px] border border-[#D1DCF0] bg-[#F7F9FC] p-5">
            <p className="text-xs uppercase tracking-widest text-[#6B82A8]">
              Avg. Time to Hire
            </p>
            <p className="mt-2 text-3xl font-bold text-[#0F2240]">18 Days</p>
          </div>
          <div className="rounded-[12px] border border-[#C7D9F0] bg-[#E8F0FB] p-5">
            <p className="text-xs uppercase tracking-widest text-[#1E5FA8]">
              Completed Placements
            </p>
            <p className="mt-2 text-3xl font-bold text-[#1E5FA8]">482</p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {(['ALL', 'ACTIVE', 'DRAFT'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleTabFilter(tab)}
                className={
                  selectedTab === tab
                    ? 'border-b-2 border-[#1E5FA8] pb-2 text-sm font-semibold text-[#1E5FA8]'
                    : 'pb-2 text-sm text-[#6B82A8] transition-colors hover:text-[#0F2240]'
                }
              >
                {tab === 'ALL' ? 'All Jobs' : tab === 'ACTIVE' ? 'Active' : 'Drafts'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="rounded-lg p-2 text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] hover:text-[#0F2240]"
          >
            <Filter className="h-4 w-4" />
          </button>
        </div>

        {showFilters && (
          <div className="mt-3 rounded-[12px] border border-[#D1DCF0] bg-white p-4">
            <GenericFiltersUI<JobFilters>
              filters={jobFilters}
              onFiltersChange={setJobFilters}
              onClearFilters={() => setJobFilters({})}
              filterOptions={jobFilterOptions}
            />
          </div>
        )}

        <div className="mt-3 overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white">
          <JobTable jobs={paginatedJobs} isLoading={isLoading} />
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-[#6B82A8]">
              Showing {shownCount} of {jobs.length} positions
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

      <Dialog open={assignModal} onOpenChange={() => setAssignModal(false)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Assign Job</DialogTitle>
          </DialogHeader>

          <div className="mt-2 space-y-4">
            <div>
              <Label htmlFor="worker">Select Worker</Label>
              <Select
                value={selectedWorker?.id || assignedWorkerId}
                onValueChange={(val) => setAssignedWorkerId(val)}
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
                value={selectedJob?.id || assignedJobId}
                onValueChange={(val) => setAssignedJobId(val)}
              >
                <SelectTrigger id="job" className="w-full">
                  <SelectValue placeholder="Select a job" />
                </SelectTrigger>
                <SelectContent>
                  {jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id}>
                      {job.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button
              onClick={handleAssignJob}
              disabled={isAssignPending}
              className="w-full"
            >
              {isAssignPending ? 'Assigning...' : 'Assign Job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <JobDialog
        open={visible}
        onOpenChange={(val) => setVisible(val)}
        onSubmit={onSubmit}
        isSubmitting={isPending}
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
