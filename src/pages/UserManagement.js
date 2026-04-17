import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Trash2, UserPlus, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserTable } from '../components/User/UserTable';
import { UserDetails } from '../components/UserDetails';
import { useUsers } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useState, useEffect, useMemo } from 'react';
import { GenericFiltersUI } from '@/components/GenericFiltersUi';
import { toast } from 'sonner';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious, } from '@/components/ui/pagination';
import { cn } from '@/lib/utils';
const SEGMENT_TABS = [
    { id: 'all', label: 'All Users' },
    { id: 'workers', label: 'Workers', roleFilter: 'Worker' },
    { id: 'companies', label: 'Companies', roleFilter: 'Company' },
    { id: 'admins', label: 'Admins', roleFilter: 'Admin' },
    { id: 'brokers', label: 'Brokers', roleFilter: 'Broker' },
    { id: 'owners', label: 'Owners', roleFilter: 'Owner' },
];
function segmentFromRole(role) {
    if (!role)
        return 'all';
    const r = role.toLowerCase();
    if (r === 'worker')
        return 'workers';
    if (r === 'company')
        return 'companies';
    if (r === 'admin')
        return 'admins';
    if (r === 'broker')
        return 'brokers';
    if (r === 'owner')
        return 'owners';
    return 'all';
}
export function UserManagement() {
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
    const { selectedUser, setSelectedUser, userFilters, setUserFilters } = useAdminStore();
    const { data, isLoading, error } = useUsers({
        ...userFilters,
        page: currentPage,
        limit: 10,
    });
    const usersData = data;
    useEffect(() => {
        setSelectedUsers([]);
    }, [usersData]);
    const meta = usersData?.data?.meta;
    const limit = meta?.limit ?? 10;
    const page = meta?.page ?? currentPage;
    const totalRecords = meta?.total ?? 0;
    const totalPages = Math.max(1, meta?.pages ?? (totalRecords > 0 ? Math.ceil(totalRecords / limit) : 1));
    const activeSegment = useMemo(() => segmentFromRole(userFilters.role), [userFilters.role]);
    const handleFiltersChange = (filters) => {
        setUserFilters(filters);
        setCurrentPage(1);
    };
    const handleClearFilters = () => {
        setUserFilters({});
        setCurrentPage(1);
    };
    const handleSegment = (segment) => {
        const tab = SEGMENT_TABS.find((t) => t.id === segment);
        setUserFilters({
            ...userFilters,
            role: tab?.roleFilter,
        });
        setCurrentPage(1);
    };
    const handleSelectUser = (userId) => {
        setSelectedUsers((prev) => prev.includes(userId)
            ? prev.filter((id) => id !== userId)
            : [...prev, userId]);
    };
    const handleSelectAll = (checked) => {
        const items = usersData?.data?.items;
        if (checked && items?.length) {
            setSelectedUsers(items
                .filter(Boolean)
                .map((user) => user.id)
                .filter((id) => id != null && id !== ''));
        }
        else {
            setSelectedUsers([]);
        }
    };
    const handleBulkDelete = () => {
        toast.message('Bulk delete', {
            description: `Selected: ${selectedUsers.length} user(s)`,
        });
        setSelectedUsers([]);
    };
    const userFilterOptions = [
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
    const renderPageNumbers = () => {
        const pages = [];
        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++)
                pages.push(i);
        }
        else {
            if (currentPage > 3)
                pages.push(1, 'ellipsis');
            else
                for (let i = 1; i <= 3; i++)
                    pages.push(i);
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            for (let i = start; i <= end; i++) {
                if (!pages.includes(i))
                    pages.push(i);
            }
            if (currentPage < totalPages - 2)
                pages.push('ellipsis', totalPages);
            else
                for (let i = totalPages - 2; i <= totalPages; i++)
                    if (!pages.includes(i))
                        pages.push(i);
        }
        return pages.map((p, idx) => {
            if (p === 'ellipsis') {
                return (_jsx(PaginationItem, { children: _jsx(PaginationEllipsis, {}) }, `e-${idx}`));
            }
            return (_jsx(PaginationItem, { children: _jsx(PaginationLink, { onClick: () => setCurrentPage(p), isActive: currentPage === p, className: cn('min-w-9 rounded-lg', currentPage === p
                        ? 'cursor-pointer border-0 bg-[#1E5FA8] text-white hover:bg-[#163F72] hover:text-white'
                        : 'cursor-pointer border-0 bg-transparent text-[#6B82A8] hover:bg-[#F0F4FA] hover:text-[#0F2240]'), children: p }) }, p));
        });
    };
    const startIdx = totalRecords === 0 ? 0 : (page - 1) * limit + 1;
    const endIdx = Math.min(page * limit, totalRecords);
    if (error) {
        return (_jsxs("div", { className: "space-y-6 bg-[#F0F4FA] px-1 py-2", children: [_jsx("h1", { className: "text-3xl font-bold text-[#0F2240]", children: "User Management" }), _jsxs("div", { className: "rounded-[12px] bg-white p-8 text-center shadow-[var(--shadow)]", children: [_jsx("h3", { className: "text-lg font-semibold text-destructive", children: "Error Loading Users" }), _jsx("p", { className: "mt-2 text-[#6B82A8]", children: "There was an error loading the user data. Please try again later." })] })] }));
    }
    return (_jsxs("div", { className: "space-y-6 bg-[#F0F4FA] px-1 py-2", children: [_jsxs("div", { className: "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-[#0F2240]", children: "User Management" }), _jsxs("p", { className: "mt-1 text-[#6B82A8]", children: [_jsx("span", { className: "font-semibold text-[#1E5FA8]", children: totalRecords.toLocaleString() }), ' ', "Total users across all departments"] })] }), _jsxs(Button, { type: "button", className: "shrink-0 rounded-lg bg-[#1E5FA8] text-white hover:bg-[#163F72]", onClick: () => toast.message('Add User', { description: 'Coming soon.' }), children: [_jsx(UserPlus, { className: "mr-2 h-4 w-4" }), "Add User"] })] }), _jsxs("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [_jsx("div", { className: "flex flex-wrap items-center gap-2", children: SEGMENT_TABS.map((tab) => {
                            const active = activeSegment === tab.id;
                            return (_jsx("button", { type: "button", onClick: () => handleSegment(tab.id), className: cn('rounded-full px-4 py-1.5 text-sm font-medium transition-colors', active
                                    ? 'bg-[#1E5FA8] text-white'
                                    : 'border border-[#D1DCF0] bg-white text-[#6B82A8] hover:bg-[#F0F4FA]'), children: tab.label }, tab.id));
                        }) }), _jsxs(Button, { type: "button", variant: "outline", className: "w-full shrink-0 border-[#D1DCF0] bg-white text-[#0F2240] hover:bg-[#F0F4FA] sm:w-auto", onClick: () => setMoreFiltersOpen((o) => !o), children: [_jsx(SlidersHorizontal, { className: "mr-2 h-4 w-4" }), moreFiltersOpen ? 'Hide Filters' : 'More Filters'] })] }), moreFiltersOpen && (_jsx(GenericFiltersUI, { filters: userFilters, onFiltersChange: handleFiltersChange, onClearFilters: handleClearFilters, filterOptions: userFilterOptions, brandVariant: true })), selectedUsers.length > 0 && (_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#D1DCF0] bg-white px-4 py-3 shadow-sm", children: [_jsxs("span", { className: "text-sm text-[#6B82A8]", children: [selectedUsers.length, " user", selectedUsers.length === 1 ? '' : 's', " selected"] }), _jsxs(Button, { variant: "destructive", size: "sm", className: "rounded-lg", onClick: handleBulkDelete, children: [_jsx(Trash2, { className: "mr-2 h-4 w-4" }), "Delete Selected (", selectedUsers.length, ")"] })] })), _jsxs("div", { className: "overflow-hidden rounded-[12px] bg-white shadow-[var(--shadow)]", children: [_jsx(UserTable, { users: (usersData?.data?.items ?? []).filter((u) => u != null), isLoading: isLoading, selectedUsers: selectedUsers, onSelectUser: handleSelectUser, onSelectAll: handleSelectAll }), !isLoading && (_jsxs("div", { className: "flex flex-col gap-4 border-t border-[#F0F4FA] px-4 py-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("p", { className: "text-sm text-[#6B82A8]", children: ["Showing ", startIdx, " to ", endIdx, " of", ' ', totalRecords.toLocaleString(), " users"] }), totalPages >= 1 && (_jsx(Pagination, { className: "mx-0 w-full justify-end sm:w-auto", children: _jsxs(PaginationContent, { className: "flex-wrap gap-1", children: [_jsx(PaginationItem, { children: _jsx(PaginationPrevious, { onClick: () => setCurrentPage((p) => Math.max(1, p - 1)), className: cn('rounded-lg border-0', currentPage <= 1
                                                    ? 'pointer-events-none opacity-40'
                                                    : 'cursor-pointer text-[#6B82A8] hover:bg-[#F0F4FA]') }) }), renderPageNumbers(), _jsx(PaginationItem, { children: _jsx(PaginationNext, { onClick: () => setCurrentPage((p) => Math.min(totalPages, p + 1)), className: cn('rounded-lg border-0', currentPage >= totalPages
                                                    ? 'pointer-events-none opacity-40'
                                                    : 'cursor-pointer text-[#6B82A8] hover:bg-[#F0F4FA]') }) })] }) }))] }))] }), _jsx(UserDetails, { user: selectedUser, open: !!selectedUser, onClose: () => setSelectedUser(null) })] }));
}
