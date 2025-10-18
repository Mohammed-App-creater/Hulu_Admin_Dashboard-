import { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

import {
  useJobAssignments,
  useAssignJob,
  useWorkers,
  useJobs,
  useCompanies,
  useAssignmentApproval,
  useAssignmentRejection,
} from '../hooks/useApi';
import { Assignment, Company, Job, WorkerEntity } from '@/types';
import { useAdminStore } from '@/stores/adminStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function JobAssignmentPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [assignModal, setAssignModal] = useState(false);
  const [assignedWorkerId, setAssignedWorkerId] = useState('');
  const [assignedJobId, setAssignedJobId] = useState('');

  // filters from store
  const {
    setAssignmentFilters,
    assignmentFilters,
    jobFilters,
    selectedJob,
    selectedWorker,
  } = useAdminStore();

  const { data: assignments, isLoading } = useJobAssignments(assignmentFilters);
  const { mutateAsync: AssginJob, isPending: isAssignPending } = useAssignJob();

  // job
  const { data: jobsData, isLoading: isLoadingJobs } = useJobs(jobFilters);
  const jobs = (jobsData as Job[]) || [];

  // worker
  const { data: WorkerData } = useWorkers();
  const workers = (WorkerData as WorkerEntity[]) || [];

  // company
  const { data: companyData } = useCompanies();
  const companies = (companyData as Company[]) || [];

  // admin approval and rejection hook
  const { mutateAsync: ApproveAssignment, isPending: isApproveAssign } =
    useAssignmentApproval();

  const { mutateAsync: RejectAssignment, isPending: isRejectAssign } =
    useAssignmentRejection();

  const assignmentsData = (assignments as Assignment[]) || [];
  const perPage = 10;
  const totalPages = Math.ceil(assignmentsData.length / perPage);

  const paginatedAssignments = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return assignmentsData.slice(start, start + perPage);
  }, [assignmentsData, currentPage]);

  const handleAssignJob = () => {
    const data = {
      jobId: assignedJobId,
      workerId: assignedWorkerId,
    };
    AssginJob(data);

    setAssignModal(false);
    setAssignedWorkerId('');
    setAssignedJobId('');
  };

  // clear filters
  const clearFilters = () => setAssignmentFilters({});

  // --- NEW: Approve / Reject (UI only, no API integration yet) ---
  const handleApprove = (id: string) => {
    ApproveAssignment(id);
  };

  const handleReject = (id: string) => {
    RejectAssignment(id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Job Assignment</h1>
          <p className="text-muted-foreground">
            Assign jobs to workers and view assignment history.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setAssignModal(true)}>
            <CheckCircle size={14} className="mr-1" />
            Assign Job
          </Button>
        </div>
      </div>

      {/* Custom Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div>
            <Label htmlFor="jobId" className="mb-2">
              Job
            </Label>
            <Select
              value={assignmentFilters.jobId ?? ''}
              onValueChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  jobId: e,
                })
              }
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

          <div>
            <Label htmlFor="workerId" className="mb-2">
              Worker
            </Label>
            <Select
              value={assignmentFilters.workerId ?? ''}
              onValueChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  workerId: e,
                })
              }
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
            <Label htmlFor="companyId" className="mb-2">
              Company
            </Label>
            <Select
              value={assignmentFilters.companyId ?? ''}
              onValueChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  companyId: e,
                })
              }
            >
              <SelectTrigger id="company" className="w-full">
                <SelectValue placeholder="Select a company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.user.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="status" className="mb-2">
              Status
            </Label>
            <select
              id="status"
              value={assignmentFilters?.status || ''}
              onChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  status: e.target.value as
                    | 'PENDING'
                    | 'APPROVED'
                    | 'REJECTED'
                    | undefined,
                })
              }
              className="border rounded-md px-2 py-1 w-full"
            >
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </CardContent>
        <CardContent>
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Clear Filters
          </Button>
        </CardContent>
      </Card>

      {/* Assignment History */}
      <Card>
        <CardHeader>
          <CardTitle>Assignment History ({assignmentsData.length})</CardTitle>
          <CardDescription>Track all job assignment activities</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : (
            <table className="w-full border text-sm">
              <thead>
                <tr className="bg-muted text-left">
                  <th className="p-2">Worker</th>
                  <th className="p-2">Job</th>
                  <th className="p-2">Company</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Admin Approval</th>
                  <th className="p-2">Assigned At</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAssignments.map((assignment) => (
                  <tr key={assignment.id} className="border-t">
                    <td className="p-2">
                      {assignment.worker?.user?.fullName || assignment.workerId}
                    </td>
                    <td className="p-2">
                      {assignment.job?.title || assignment.jobId}
                    </td>
                    <td className="p-2">
                      {assignment.job?.company.user.fullName || 'N/A'}
                    </td>
                    <td className="p-2">{assignment.status}</td>
                    <td className="p-2">{assignment.adminApproved}</td>
                    <td className="p-2">
                      {new Date(assignment.appliedAt).toLocaleString()}
                    </td>
                    <td className="p-2 flex gap-2">
                      {assignment.adminApproved === 'PENDING' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(assignment.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(assignment.id)}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>

        {/* Pagination */}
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

      {/* Assign Modal */}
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
    </div>
  );
}
