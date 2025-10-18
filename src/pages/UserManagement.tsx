import { Plus, Download, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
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

import { UserTable } from '../components/User/UserTable';
import { UserDetails } from '../components/UserDetails';
import { useUsers } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import type {
  PaginatedResponse,
  User,
  UserFilters,
  UserFilters as UserFiltersType,
} from '../types';
import { useState, useEffect } from 'react';
import { FilterOption, GenericFiltersUI } from '@/components/GenericFiltersUi';

export function UserManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const { selectedUser, setSelectedUser, userFilters, setUserFilters } =
    useAdminStore();

  // Fetch users with current page
  const { data, isLoading, error, refetch } = useUsers({
    ...userFilters,
    page: currentPage,
    limit: 10,
  });

  const usersData = data as PaginatedResponse<User>;

  // Reset selection if data changes
  useEffect(() => {
    setSelectedUsers([]);
  }, [usersData]);

  const handleFiltersChange = (filters: UserFiltersType) => {
    setUserFilters(filters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleClearFilters = () => {
    setUserFilters({});
    setCurrentPage(1);
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked && usersData?.data) {
      setSelectedUsers(usersData.data.items.map((user: User) => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleBulkDelete = () => {
    console.log('Bulk delete users:', selectedUsers);
    setSelectedUsers([]);
    // Optionally refetch data after deletion
    // refetch();
  };

  const userFilterOptions: FilterOption[] = [
    { key: 'email', label: 'Email', type: 'search' },
    {
      key: 'role',
      label: 'Role',
      type: 'select',
      options: ['Admin', 'Worker', 'Company', 'Owner', 'Broker'],
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['Active', 'Inactive', 'Pending'],
    },
    {
      key: 'verification',
      label: 'Verification',
      type: 'select',
      options: ['Approved', 'Pending', 'Rejected'],
    },
    { key: 'dateFrom', label: 'Date From', type: 'date' },
    { key: 'dateTo', label: 'Date To', type: 'date' },
  ];

  const handleExport = () => {
    console.log('Export users');
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">User Management</h1>
          <p className="text-muted-foreground">
            Manage users, approve registrations, and handle user-related tasks.
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <h3 className="text-lg font-semibold text-destructive">
              Error Loading Users
            </h3>
            <p className="text-muted-foreground mt-2">
              There was an error loading the user data. Please try again later.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Helper for rendering dynamic page numbers with ellipsis
  const renderPageNumbers = () => {
    const totalPages = usersData?.data.meta.total || 1;
    const pages: (number | 'ellipsis')[] = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      // Always show first, last, and 2 around current page
      if (currentPage > 3) pages.push(1, 'ellipsis');
      else for (let i = 1; i <= 3; i++) pages.push(i);

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }

      if (currentPage < totalPages - 2) pages.push('ellipsis', totalPages);
      else
        for (let i = totalPages - 2; i <= totalPages; i++)
          if (!pages.includes(i)) pages.push(i);
    }

    return pages.map((page, idx) => {
      if (page === 'ellipsis') {
        return (
          <PaginationItem key={`e-${idx}`}>
            <PaginationEllipsis />
          </PaginationItem>
        );
      }
      return (
        <PaginationItem key={page}>
          <PaginationLink
            onClick={() => setCurrentPage(page as number)}
            isActive={currentPage === page}
            className="cursor-pointer"
          >
            {page}
          </PaginationLink>
        </PaginationItem>
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">User Management</h1>
          <p className="text-muted-foreground">
            Manage users, approve registrations, and handle user-related tasks.
          </p>
        </div>
        <div className="flex gap-2">
          {/* <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button> */}
          {/* <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button> */}
        </div>
      </div>

      <GenericFiltersUI<UserFilters>
        filters={userFilters}
        onFiltersChange={setUserFilters}
        onClearFilters={() => setUserFilters({})}
        filterOptions={userFilterOptions}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardDescription>
                {selectedUsers.length > 0
                  ? `${selectedUsers.length} user${
                      selectedUsers.length === 1 ? '' : 's'
                    } selected`
                  : 'Manage your platform users'}
              </CardDescription>
            </div>
            {selectedUsers.length > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Selected ({selectedUsers.length})
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <UserTable
            users={usersData?.data.items || []}
            isLoading={isLoading}
            selectedUsers={selectedUsers}
            onSelectUser={handleSelectUser}
            onSelectAll={handleSelectAll}
          />
        </CardContent>

        {usersData?.data.meta.total > 1 && (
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

                {renderPageNumbers()}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage(
                        Math.min(usersData.data.meta.total, currentPage + 1)
                      )
                    }
                    className={
                      currentPage === usersData.data.meta.total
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

      <UserDetails
        user={selectedUser}
        open={!!selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </div>
  );
}
