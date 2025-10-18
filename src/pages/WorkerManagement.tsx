import { Plus, Download, Trash2 } from 'lucide-react';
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
import { WorkerTable } from '../components/Worker/WorkerTable';
import { UserDetails } from '../components/UserDetails';
import { useCreateWorker, useWorkers } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useEffect, useState } from 'react';
import { RegisterWorkerForm, WorkerFilters, WorkerEntity } from '@/types';
import RegisterWorkerDialog from '@/components/modal/WorkerModal';
import { FilterOption, GenericFiltersUI } from '@/components/GenericFiltersUi';
import { WorkerDetails } from '@/components/Worker/WorkerDetail';

export function WorkerManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedWorkers, setSelectedWorkers] = useState<string[]>([]);
  const { selectedWorker, setSelectedWorker, workerFilters, setWorkerFilters } =
    useAdminStore();
  const [open, setOpen] = useState(false);

  const { data: workersData, isLoading, error } = useWorkers(workerFilters);

  const allWorkers = workersData || [];

  // useEffect(() => {
  //   setSelectedWorkers([]);
  // }, [allWorkers]);

  console.log('all user worldfsd', allWorkers);

  const {
    mutate: createWorker,
    isPending,
    error: createWorkerError,
    isError,
    isSuccess,
  } = useCreateWorker();

  const pageSize = 10;
  const totalPages = Math.ceil(allWorkers.length / pageSize);

  const paginatedWorkers = allWorkers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // console.log('paginated workers', paginatedWorkers);

  const handleSelectWorker = (workerId: string) => {
    setSelectedWorkers((prev) =>
      prev.includes(workerId)
        ? prev.filter((id) => id !== workerId)
        : [...prev, workerId]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedWorkers(
        paginatedWorkers.map((worker: WorkerEntity) => worker.id)
      );
    } else {
      setSelectedWorkers([]);
    }
  };

  const handleBulkDelete = () => {
    console.log('Bulk delete workers:', selectedWorkers);
    setSelectedWorkers([]);
  };

  const handleExport = () => {
    console.log('Export workers');
  };

  const visiblePages = 5;
  let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
  let endPage = Math.min(startPage + visiblePages - 1, totalPages);
  if (endPage - startPage + 1 < visiblePages) {
    startPage = Math.max(endPage - visiblePages + 1, 1);
  }

  const handleCloseModal = () => {
    setOpen(false);
  };

  const handleSubmit = (data: RegisterWorkerForm) => {
    console.log('form', data);
    createWorker(data);
    if (isSuccess || isError) {
      setOpen(false);
    }
  };

  // filter option for worker
  const workerFilterOptions: FilterOption[] = [
    // {
    //   key: 'categoryId',
    //   label: 'Category',
    //   type: 'select',
    //   options: ['Cat1', 'Cat2'],
    // },
    // {
    //   key: 'roleId',
    //   label: 'Role',
    //   type: 'select',
    //   options: ['Role1', 'Role2'],
    // },
    // {
    //   key: 'specialtyId',
    //   label: 'Specialty',
    //   type: 'select',
    //   options: ['Spec1', 'Spec2'],
    // },
    // {
    //   key: 'workTypeId',
    //   label: 'Work Type',
    //   type: 'select',
    //   options: ['Full-time', 'Part-time'],
    // },
    { key: 'q', label: 'Search', type: 'search' },
    // { key: 'title', label: 'Job Title', type: 'search' },
    // { key: 'jobLocation', label: 'Location', type: 'search' },

    { key: 'title', label: 'Job Title', type: 'search' },
    { key: 'hasPhoto', label: 'Has Photo', type: 'boolean' },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['ACTIVE', 'INACTIVE', 'PENDING', 'REJECTED'],
    },
    {
      key: 'verification',
      label: 'Verification',
      type: 'select',
      options: ['PENDING', 'APPROVED', 'REJECTED'],
    },
    // { key: 'startDate', label: 'Start Date', type: 'date' },
  ];

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Worker Management
          </h1>
          <p className="text-muted-foreground">
            Manage worker profiles, skills, certifications, and portfolios.
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <h3 className="text-lg font-semibold text-destructive">
              Error Loading Workers
            </h3>
            <p className="text-muted-foreground mt-2">
              There was an error loading the worker data. Please try again
              later.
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
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Worker Management
          </h1>
          <p className="text-muted-foreground">
            Manage worker profiles, skills, certifications, and portfolios.
          </p>
        </div>
        <div className="flex gap-2">
          {/* <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button> */}
          <Button onClick={() => setOpen(true)} className="bg-primary">
            <Plus className="h-4 w-4 mr-2" />
            Add Worker
          </Button>
        </div>
      </div>

      <GenericFiltersUI<WorkerFilters>
        filters={workerFilters}
        onFiltersChange={setWorkerFilters}
        onClearFilters={() => setWorkerFilters({})}
        filterOptions={workerFilterOptions}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Workers ({allWorkers.length})</CardTitle>
              <CardDescription>
                {selectedWorkers.length > 0
                  ? `${selectedWorkers.length} worker${
                      selectedWorkers.length === 1 ? '' : 's'
                    } selected`
                  : 'Manage your platform workers'}
              </CardDescription>
            </div>
            {selectedWorkers.length > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Selected ({selectedWorkers.length})
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-6 max-w-[76rem]">
          {/* fliter */}
          <WorkerTable
            workers={paginatedWorkers}
            isLoading={isLoading}
            selectedWorkers={selectedWorkers}
            onSelectWorker={handleSelectWorker}
            onSelectAll={handleSelectAll}
          />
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
                      currentPage === 1 ? 'pointer-events-none opacity-50' : ''
                    }
                  />
                </PaginationItem>

                {startPage > 1 && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}

                {Array.from({ length: endPage - startPage + 1 }, (_, i) => {
                  const page = startPage + i;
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

                {endPage < totalPages && (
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
                        : ''
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardContent>
        )}
      </Card>

      <WorkerDetails
        worker={selectedWorker}
        open={!!selectedWorker}
        onClose={() => setSelectedWorker(null)}
      />

      <RegisterWorkerDialog
        open={open}
        onOpenChange={handleCloseModal}
        onSubmit={handleSubmit}
        isSubmitting={false}
        isCreate={true}
        workerId={''}
      />
    </div>
  );
}
