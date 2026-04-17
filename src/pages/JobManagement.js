import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CheckCircle, ChevronLeft, ChevronRight, Filter, Plus, TrendingUp, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JobTable } from '../components/Jobs/JobTable';
import { useAssignJob, useCreateJob, useJobs, useWorkers } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import JobDialog from '@/components/modal/JobModal';
import { GenericFiltersUI } from '@/components/GenericFiltersUi';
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
    const jobs = jobsData || [];
    const workers = workerData || [];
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
    const onSubmit = (data) => {
        createJob(data);
        setVisible(false);
    };
    const jobFilterOptions = [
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
    const handleTabFilter = (tab) => {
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
    const selectedTab = String(jobFilters.status || '').toUpperCase() === 'ACTIVE'
        ? 'ACTIVE'
        : String(jobFilters.status || '').toUpperCase() === 'DRAFT'
            ? 'DRAFT'
            : 'ALL';
    if (error) {
        return (_jsxs("div", { className: "space-y-6 overflow-x-hidden", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-5xl font-bold text-[#0F2240]", children: "Job Management" }), _jsx("p", { className: "mt-1 text-[#6B82A8]", children: "Oversee and optimize your organization's technical recruitment pipeline." })] }), _jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-8 text-center", children: [_jsx("h3", { className: "text-lg font-semibold text-destructive", children: "Error Loading Jobs" }), _jsx("p", { className: "mt-2 text-[#6B82A8]", children: "There was an error loading the job data. Please try again later." })] })] }));
    }
    return (_jsxs("div", { className: "space-y-6 overflow-x-hidden", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 md:flex-row md:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-5xl font-bold text-[#0F2240]", children: "Job Management" }), _jsx("p", { className: "mt-1 text-[#6B82A8]", children: "Oversee and optimize your organization's technical recruitment pipeline." })] }), _jsxs("div", { className: "flex gap-2", children: [_jsxs(Button, { variant: "outline", onClick: () => setAssignModal(true), className: "rounded-lg border border-[#D1DCF0] px-4 py-2 text-[#0F2240] hover:bg-[#F7F9FC]", children: [_jsx(CheckCircle, { size: 12 }), "Assign Job"] }), _jsxs(Button, { onClick: () => setVisible(true), className: "h-auto rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-white hover:bg-[#184f8c]", children: [_jsx(Plus, { className: "mr-1 h-4 w-4" }), "Create Job"] })] })] }), _jsxs("section", { className: "grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]", children: [_jsx("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-6", children: _jsxs("div", { className: "flex items-center justify-between gap-6", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: "Active Pipeline" }), _jsx("p", { className: "mt-3 text-6xl font-bold text-[#0F2240]", children: jobs.length }), _jsxs("p", { className: "mt-3 max-w-xs text-sm text-[#6B82A8]", children: ["You have ", jobs.length, " active job postings receiving an average of 42 applications per week. Performance is up 12% from last quarter."] })] }), _jsx(TrendingUp, { className: "h-20 w-20 text-[#D1DCF0]" })] }) }), _jsxs("div", { className: "flex flex-col gap-4", children: [_jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-[#F7F9FC] p-5", children: [_jsx("p", { className: "text-xs uppercase tracking-widest text-[#6B82A8]", children: "Avg. Time to Hire" }), _jsx("p", { className: "mt-2 text-3xl font-bold text-[#0F2240]", children: "18 Days" })] }), _jsxs("div", { className: "rounded-[12px] border border-[#C7D9F0] bg-[#E8F0FB] p-5", children: [_jsx("p", { className: "text-xs uppercase tracking-widest text-[#1E5FA8]", children: "Completed Placements" }), _jsx("p", { className: "mt-2 text-3xl font-bold text-[#1E5FA8]", children: "482" })] })] })] }), _jsxs("section", { children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("div", { className: "flex items-center gap-6", children: ['ALL', 'ACTIVE', 'DRAFT'].map((tab) => (_jsx("button", { type: "button", onClick: () => handleTabFilter(tab), className: selectedTab === tab
                                        ? 'border-b-2 border-[#1E5FA8] pb-2 text-sm font-semibold text-[#1E5FA8]'
                                        : 'pb-2 text-sm text-[#6B82A8] transition-colors hover:text-[#0F2240]', children: tab === 'ALL' ? 'All Jobs' : tab === 'ACTIVE' ? 'Active' : 'Drafts' }, tab))) }), _jsx("button", { type: "button", onClick: () => setShowFilters((prev) => !prev), className: "rounded-lg p-2 text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] hover:text-[#0F2240]", children: _jsx(Filter, { className: "h-4 w-4" }) })] }), showFilters && (_jsx("div", { className: "mt-3 rounded-[12px] border border-[#D1DCF0] bg-white p-4", children: _jsx(GenericFiltersUI, { filters: jobFilters, onFiltersChange: setJobFilters, onClearFilters: () => setJobFilters({}), filterOptions: jobFilterOptions }) })), _jsx("div", { className: "mt-3 overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white", children: _jsx(JobTable, { jobs: paginatedJobs, isLoading: isLoading }) }), totalPages > 1 && (_jsxs("div", { className: "flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("p", { className: "text-sm text-[#6B82A8]", children: ["Showing ", shownCount, " of ", jobs.length, " positions"] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: () => setCurrentPage(Math.max(1, safeCurrentPage - 1)), className: "flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === 1, "aria-label": "Previous page", children: _jsx(ChevronLeft, { className: "h-4 w-4" }) }), getPaginationRange(safeCurrentPage, totalPages).map((page) => (_jsx("button", { type: "button", onClick: () => setCurrentPage(page), className: page === safeCurrentPage
                                            ? 'h-9 w-9 rounded-lg bg-[#1E5FA8] text-sm text-white'
                                            : 'h-9 w-9 rounded-lg text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]', children: page }, page))), _jsx("button", { type: "button", onClick: () => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1)), className: "flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === totalPages, "aria-label": "Next page", children: _jsx(ChevronRight, { className: "h-4 w-4" }) })] })] }))] }), _jsx(Dialog, { open: assignModal, onOpenChange: () => setAssignModal(false), children: _jsxs(DialogContent, { className: "sm:max-w-[400px]", children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: "Assign Job" }) }), _jsxs("div", { className: "mt-2 space-y-4", children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "worker", children: "Select Worker" }), _jsxs(Select, { value: selectedWorker?.id || assignedWorkerId, onValueChange: (val) => setAssignedWorkerId(val), children: [_jsx(SelectTrigger, { id: "worker", className: "w-full", children: _jsx(SelectValue, { placeholder: "Select a worker" }) }), _jsx(SelectContent, { children: workers.map((worker) => (_jsx(SelectItem, { value: worker.id, children: worker.user.fullName }, worker.id))) })] })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "job", children: "Select Job" }), _jsxs(Select, { value: selectedJob?.id || assignedJobId, onValueChange: (val) => setAssignedJobId(val), children: [_jsx(SelectTrigger, { id: "job", className: "w-full", children: _jsx(SelectValue, { placeholder: "Select a job" }) }), _jsx(SelectContent, { children: jobs.map((job) => (_jsx(SelectItem, { value: job.id, children: job.title }, job.id))) })] })] })] }), _jsx(DialogFooter, { className: "mt-4", children: _jsx(Button, { onClick: handleAssignJob, disabled: isAssignPending, className: "w-full", children: isAssignPending ? 'Assigning...' : 'Assign Job' }) })] }) }), _jsx(JobDialog, { open: visible, onOpenChange: (val) => setVisible(val), onSubmit: onSubmit, isSubmitting: isPending })] }));
}
function getPaginationRange(currentPage, totalPages) {
    const visiblePages = 5;
    let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
    const endPage = Math.min(startPage + visiblePages - 1, totalPages);
    if (endPage - startPage + 1 < visiblePages) {
        startPage = Math.max(endPage - visiblePages + 1, 1);
    }
    return Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index);
}
