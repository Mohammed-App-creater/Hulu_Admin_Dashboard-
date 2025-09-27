import { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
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

import { useJobAssignments, useAssignJob } from '../hooks/useApi';
import { Assignment } from '@/types';
import { useAdminStore } from '@/stores/adminStore';

export function JobAssignmentPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [assignModal, setAssignModal] = useState(false);
  const [assignedWorkerId, setAssignedWorkerId] = useState('');
  const [assignedJobId, setAssignedJobId] = useState('');

  // filters from store
  const { setAssignmentFilters, assignmentFilters } = useAdminStore();

  const { data: assignments, isLoading } = useJobAssignments(assignmentFilters);
  const { mutateAsync: assignJob, isPending } = useAssignJob();

  console.log('data from the get job assignment', assignments);

  const assignmentsData = (assignments as Assignment[]) || [];
  const perPage = 10;
  const totalPages = Math.ceil(assignmentsData.length / perPage);

  const paginatedAssignments = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return assignmentsData.slice(start, start + perPage);
  }, [assignmentsData, currentPage]);

  const handleAssignJob = async () => {
    if (!assignedWorkerId || !assignedJobId) return;
    await assignJob({ workerId: assignedWorkerId, jobId: assignedJobId });
    setAssignModal(false);
    setAssignedWorkerId('');
    setAssignedJobId('');
  };

  // clear filters
  const clearFilters = () => setAssignmentFilters({});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Job Assignment</h1>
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
              Job ID
            </Label>
            <input
              id="jobId"
              type="text"
              value={assignmentFilters?.jobId || ''}
              onChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  jobId: e.target.value,
                })
              }
              className="border rounded-md px-2 py-1 w-full"
              placeholder="Search by Job ID"
            />
          </div>

          <div>
            <Label htmlFor="workerId" className="mb-2">
              Worker ID
            </Label>
            <input
              id="workerId"
              type="text"
              value={assignmentFilters?.workerId || ''}
              onChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  workerId: e.target.value,
                })
              }
              className="border rounded-md px-2 py-1 w-full"
              placeholder="Search by Worker ID"
            />
          </div>

          <div>
            <Label htmlFor="companyId" className="mb-2">
              Company ID
            </Label>
            <input
              id="companyId"
              type="text"
              value={assignmentFilters?.companyId || ''}
              onChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  companyId: e.target.value,
                })
              }
              className="border rounded-md px-2 py-1 w-full"
              placeholder="Search by Company ID"
            />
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
                  status: e.target.value,
                })
              }
              className="border rounded-md px-2 py-1 w-full"
            >
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="ACTIVE">Active</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="CLOSED">Closed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <Label htmlFor="assignedAt" className="mb-2">
              Assigned Date
            </Label>
            <input
              id="assignedAt"
              type="date"
              value={assignmentFilters?.assignedAt || ''}
              onChange={(e) =>
                setAssignmentFilters({
                  ...assignmentFilters,
                  assignedAt: e.target.value,
                })
              }
              className="border rounded-md px-2 py-1 w-full"
            />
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
                  <th className="p-2">Assigned At</th>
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
                    <td className="p-2">{assignment.job.companyId}</td>
                    <td className="p-2">{assignment.status}</td>
                    <td className="p-2">
                      {new Date(assignment.appliedAt).toLocaleString()}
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
      <Dialog open={assignModal} onOpenChange={setAssignModal}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Assign Job</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            <div>
              <Label>Worker ID</Label>
              <input
                type="text"
                value={assignedWorkerId}
                onChange={(e) => setAssignedWorkerId(e.target.value)}
                className="border rounded-md px-3 py-2 w-full"
                placeholder="Enter Worker ID"
              />
            </div>

            <div>
              <Label>Job ID</Label>
              <input
                type="text"
                value={assignedJobId}
                onChange={(e) => setAssignedJobId(e.target.value)}
                className="border rounded-md px-3 py-2 w-full"
                placeholder="Enter Job ID"
              />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button
              onClick={handleAssignJob}
              disabled={isPending}
              className="w-full"
            >
              {isPending ? 'Assigning...' : 'Assign Job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
