import { Plus, Download, Trash2, User, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { JobTable } from '../components/Jobs/JobTable';
import {
  useAssignJob,
  useCreateJob,
  useDeleteJob,
  useJobs,
  useWorkers,
} from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';

import JobDialog from '@/components/modal/JobModal';
import { CreateJobForm, Job, JobFilters, WorkerEntity } from '@/types';
import { FilterOption, GenericFiltersUI } from '@/components/GenericFiltersUi';

export function JobManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [visible, setVisible] = useState(false);
  const {
    jobFilters,
    setJobFilters,
    selectedJob,
    setSelectedJob,
    selectedWorker,
    setSelectedWorker,
  } = useAdminStore();
  const deleteJob = useDeleteJob();
  const [assignModal, setAssignModal] = useState(false);
  const [assignedWorkerId, setAssignedWorkerId] = useState('');
  const [assignedJobId, setAssignedJobId] = useState('');

  const { mutateAsync: AssginJob, isPending: isAssignPending } = useAssignJob();

  const { mutate: createJob, isPending } = useCreateJob();

  const { data: jobsData, isLoading, error } = useJobs(jobFilters);

  const jobs = (jobsData as Job[]) || [];

  console.log('jobs jobs', jobs);

  const { data: WorkerData } = useWorkers();

  const workers = (WorkerData as WorkerEntity[]) || [];

  const jobsPerPage = 10;
  const totalPages = Math.ceil(jobs.length / jobsPerPage);

  // slice jobs for current page
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * jobsPerPage;
    return jobs.slice(start, start + jobsPerPage);
  }, [jobs, currentPage]);

  const handleSelectJob = (jobId: string) => {
    setSelectedJobs((prev) =>
      prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [...prev, jobId]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedJobs(paginatedJobs.map((job: any) => job.id));
    } else {
      setSelectedJobs([]);
    }
  };

  const handleBulkDelete = (jobIds: string[]) => {
    for (let id of jobIds) {
      deleteJob.mutate(id, {
        onSuccess: () => {
          console.log('Bulk delete jobs:', jobIds);
          setSelectedJobs([]);
        },
      });
    }
  };

  // const handleExport = () => {
  //   console.log('Export jobs');
  // };

  const handleAssignJob = () => {
    const data = {
      jobId: assignedJobId,
      workerId: assignedWorkerId,
    };
    AssginJob(data);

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
      options: ['ACTIVE', 'CLOSED', 'IN_PROGRESS', 'CANCELLED'],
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

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Job Management</h1>
          <p className="text-muted-foreground">
            Manage job postings, applications, and job-related activities.
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <h3 className="text-lg font-semibold text-destructive">
              Error Loading Jobs
            </h3>
            <p className="text-muted-foreground mt-2">
              There was an error loading the job data. Please try again later.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Job Management</h1>
          <p className="text-muted-foreground">
            Manage job postings, applications, and job-related activities.
          </p>
        </div>
        <div className="flex gap-2">
          {/* <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button> */}
          <Button variant="outline" onClick={() => setAssignModal(true)}>
            <CheckCircle size={12} />
            Assign Job
          </Button>
          <Button onClick={() => setVisible(!visible)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Job
          </Button>
        </div>
      </div>

      <GenericFiltersUI<JobFilters>
        filters={jobFilters}
        onFiltersChange={setJobFilters}
        onClearFilters={() => setJobFilters({})}
        filterOptions={jobFilterOptions}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Jobs ({jobs.length})</CardTitle>
              <CardDescription>
                {selectedJobs.length > 0
                  ? `${selectedJobs.length} job${
                      selectedJobs.length === 1 ? '' : 's'
                    } selected`
                  : 'Manage your platform jobs'}
              </CardDescription>
            </div>
            {selectedJobs.length > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleBulkDelete(selectedJobs)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Selected ({selectedJobs.length})
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <JobTable
            jobs={paginatedJobs}
            isLoading={isLoading}
            selectedJobs={selectedJobs}
            onSelectJob={handleSelectJob}
            onSelectAll={handleSelectAll}
          />
        </CardContent>
        {totalPages > 1 && (
          <CardContent className="pt-0">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className={
                      currentPage === 1
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                {totalPages > 5 && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    className={
                      currentPage === totalPages
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardContent>
        )}
      </Card>

      <Dialog open={assignModal} onOpenChange={() => setAssignModal(false)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Assign Job</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            <div>
              <Label htmlFor="worker">Select Worker</Label>
              <Select
                value={selectedWorker?.id}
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
                value={selectedJob?.id}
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
