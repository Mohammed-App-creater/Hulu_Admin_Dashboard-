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
import { CompanyTable } from '../components/Company/CompanyTable';
import { UserDetails } from '../components/UserDetails';
import { useCompanies, useCreateCompany } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useEffect, useState } from 'react';
import {
  Company,
  CompanyFilters,
  CreateCompanyForm,
  EditCompanyForm,
} from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import CompanyRegisterModal from '@/components/modal/companyModal';
import { FilterOption, GenericFiltersUI } from '@/components/GenericFiltersUi';

export function CompanyManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const {
    selectedUser,
    setSelectedUser,
    setCompanies,
    companyFilters,
    setCompanyFilters,
  } = useAdminStore();

  const [visible, setVisible] = useState(false);
  const { mutate: createCompany, isPending: isCreating } = useCreateCompany();

  const { data: companies, isLoading, refetch } = useCompanies(companyFilters);

  const companiesData = companies as Company[];

  useEffect(() => {
    setSelectedCompanies([]);
  }, [companiesData]);

  console.log('companies in the company management', companiesData);

  useEffect(() => {
    if (companiesData) {
      setCompanies(companiesData);
    }
  }, [companiesData, setCompanies]);

  const LIMIT = 10;
  const totalPages = Math.ceil((companiesData?.length || 0) / LIMIT);

  const handleSelectCompany = (companyId: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(companyId)
        ? prev.filter((id) => id !== companyId)
        : [...prev, companyId]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked && companiesData) {
      setSelectedCompanies(companiesData.map((company) => company.id));
    } else {
      setSelectedCompanies([]);
    }
  };

  const handleBulkDelete = () => {
    console.log('Bulk delete companies:', selectedCompanies);
    setSelectedCompanies([]);
  };

  // const handleExport = () => {
  //   console.log('Export companies');
  // };

  const paginatedCompanies = companiesData?.slice(
    (currentPage - 1) * LIMIT,
    currentPage * LIMIT
  );

  const visiblePages = 5;
  let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
  let endPage = Math.min(startPage + visiblePages - 1, totalPages);
  if (endPage - startPage + 1 < visiblePages) {
    startPage = Math.max(endPage - visiblePages + 1, 1);
  }

  // onSubmit
  const handleOnSubmit = (data: CreateCompanyForm | EditCompanyForm) => {
    const createData = data as CreateCompanyForm;

    console.log('create company data', createData);
    createCompany(createData);
    setVisible(false);
  };

  const companyFilterOptions: FilterOption[] = [
    {
      key: 'q',
      label: 'Search name, email,...',
      type: 'search',
    },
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
    {
      key: 'hasLogo',
      label: 'Has Logo',
      type: 'boolean',
    },
    {
      key: 'hasVerificationDocs',
      label: 'Has verification Docs',
      type: 'boolean',
    },

    {
      key: 'location',
      label: 'Location',
      type: 'search',
    },
    {
      key: 'minJobs',
      label: 'Min Jobs',
      type: 'number',
    },
    {
      key: 'maxJobs',
      label: 'Max Jobs',
      type: 'number',
    },
    {
      key: 'jobStatus',
      label: 'Job Status',
      type: 'search',
    },
    {
      key: 'jobCategory',
      label: 'Job Category',
      type: 'search',
    },
    {
      key: 'sortBy',
      label: 'Sort By',
      type: 'select',
      options: ['createdAt', 'jobsCount', 'name'],
    },
    {
      key: 'sortOrder',
      label: 'Sort Order',
      type: 'select',
      options: ['asc', 'desc'],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Company Management
          </h1>
          <p className="text-muted-foreground">
            Manage company profiles, verification documents, and company-related
            activities.
          </p>
        </div>
        <div className="flex gap-2">
          {/* <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button> */}
          <Button onClick={() => setVisible(!visible)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Company
          </Button>
        </div>
      </div>
      <GenericFiltersUI<CompanyFilters>
        filters={companyFilters}
        onFiltersChange={setCompanyFilters}
        onClearFilters={() => setCompanyFilters({})}
        filterOptions={companyFilterOptions}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Companies ({companiesData?.length || 0})</CardTitle>
              <CardDescription>
                {selectedCompanies.length > 0
                  ? `${selectedCompanies.length} compan${
                      selectedCompanies.length === 1 ? 'y' : 'ies'
                    } selected`
                  : 'Manage your platform companies'}
              </CardDescription>
            </div>
            {selectedCompanies.length > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Selected ({selectedCompanies.length})
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <CompanyTable
            companies={paginatedCompanies}
            isLoading={isLoading}
            selectedCompanies={selectedCompanies}
            onSelectCompany={handleSelectCompany}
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

      <UserDetails
        user={selectedUser}
        open={!!selectedUser}
        onClose={() => setSelectedUser(null)}
      />

      {/* modal */}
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
