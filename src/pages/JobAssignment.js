import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Briefcase, Building2, ChevronLeft, ChevronRight, Flag, User, Zap, } from 'lucide-react';
import { useAssignmentApproval, useAssignmentRejection, useAssignJob, useCompanies, useJobAssignments, useJobs, useWorkers, } from '../hooks/useApi';
import { useAdminStore } from '@/stores/adminStore';
import { format } from 'date-fns';
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis, } from 'recharts';
const performanceData = [45, 62, 38, 71, 55, 80, 43, 68, 52, 75, 40, 85].map((value, index) => ({
    value,
    id: `slot-${index}`,
}));
export function JobAssignmentPage() {
    const [currentPage, setCurrentPage] = useState(1);
    const [assignModal, setAssignModal] = useState(false);
    const [assignedWorkerId, setAssignedWorkerId] = useState('');
    const [assignedJobId, setAssignedJobId] = useState('');
    const { setAssignmentFilters, assignmentFilters, selectedJob, selectedWorker } = useAdminStore();
    const { data: assignmentsData, isLoading } = useJobAssignments(assignmentFilters);
    const { mutateAsync: assignJob, isPending: isAssignPending } = useAssignJob();
    const { data: jobsData } = useJobs();
    const { data: workerData } = useWorkers();
    const { data: companyData } = useCompanies();
    const { mutateAsync: approveAssignment, isPending: isApproveAssign } = useAssignmentApproval();
    const { mutateAsync: rejectAssignment, isPending: isRejectAssign } = useAssignmentRejection();
    const jobs = jobsData || [];
    const workers = workerData || [];
    const companies = companyData || [];
    const assignments = Array.isArray(assignmentsData)
        ? assignmentsData
        : assignmentsData?.items ??
            assignmentsData?.data ??
            assignmentsData?.assignments ??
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
    const handleApprove = (id) => {
        approveAssignment(id);
    };
    const handleReject = (id) => {
        rejectAssignment(id);
    };
    return (_jsxs("div", { className: "space-y-6 overflow-x-hidden", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-5xl font-bold text-[#0F2240]", children: "Job Assignment" }), _jsx("p", { className: "mt-1 text-[#6B82A8]", children: "Monitor, approve, and manage tactical job distribution across the operational landscape." })] }), _jsx("section", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-4", children: _jsxs("div", { className: "flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx(PillSelect, { icon: _jsx(Briefcase, { className: "h-4 w-4 text-[#6B82A8]" }), placeholder: "Job Type", value: assignmentFilters.jobId ?? '', onValueChange: (value) => setAssignmentFilters({
                                        ...assignmentFilters,
                                        jobId: value === 'ALL' ? undefined : value,
                                    }), options: [
                                        { value: 'ALL', label: 'All Jobs' },
                                        ...jobs.map((job) => ({ value: job.id, label: getJobTitle(job) })),
                                    ] }), _jsx(PillSelect, { icon: _jsx(User, { className: "h-4 w-4 text-[#6B82A8]" }), placeholder: "Worker", value: assignmentFilters.workerId ?? '', onValueChange: (value) => setAssignmentFilters({
                                        ...assignmentFilters,
                                        workerId: value === 'ALL' ? undefined : value,
                                    }), options: [
                                        { value: 'ALL', label: 'All Workers' },
                                        ...workers.map((worker) => ({
                                            value: worker.id,
                                            label: worker.user?.fullName || 'Worker',
                                        })),
                                    ] }), _jsx(PillSelect, { icon: _jsx(Building2, { className: "h-4 w-4 text-[#6B82A8]" }), placeholder: "Company", value: assignmentFilters.companyId ?? '', onValueChange: (value) => setAssignmentFilters({
                                        ...assignmentFilters,
                                        companyId: value === 'ALL' ? undefined : value,
                                    }), options: [
                                        { value: 'ALL', label: 'All Companies' },
                                        ...companies.map((company) => ({
                                            value: company.id,
                                            label: company.user?.fullName || 'Company',
                                        })),
                                    ] }), _jsx(PillSelect, { icon: _jsx(Flag, { className: "h-4 w-4 text-[#6B82A8]" }), placeholder: "Status", value: assignmentFilters.status ?? '', onValueChange: (value) => setAssignmentFilters({
                                        ...assignmentFilters,
                                        status: value === 'ALL'
                                            ? undefined
                                            : value,
                                    }), options: [
                                        { value: 'ALL', label: 'All Status' },
                                        { value: 'PENDING', label: 'Pending' },
                                        { value: 'APPROVED', label: 'Approved' },
                                        { value: 'REJECTED', label: 'Rejected' },
                                    ] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("button", { type: "button", onClick: clearFilters, className: "text-sm text-[#1E5FA8] underline-offset-2 transition hover:underline", children: "Reset Filters" }), _jsx("button", { type: "button", onClick: () => setAssignModal(true), className: "rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#163F72]", children: "Assign New Job" })] })] }) }), _jsxs("section", { className: "overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full border-collapse", children: [_jsx("thead", { children: _jsx("tr", { className: "border-b border-[#D1DCF0] bg-[#F7F9FC]", children: ['WORKER', 'JOB TITLE', 'COMPANY', 'STATUS', 'ASSIGNED AT', 'APPROVAL'].map((header) => (_jsx("th", { className: "px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: header }, header))) }) }), _jsxs("tbody", { children: [isLoading && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-6 py-8 text-center text-[#6B82A8]", children: "Loading assignments..." }) })), !isLoading && paginatedAssignments.length === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-6 py-8 text-center text-[#6B82A8]", children: "No assignments found." }) })), !isLoading &&
                                            paginatedAssignments.map((assignment) => {
                                                const workerName = getWorkerName(assignment);
                                                const workerRole = getWorkerRole(assignment);
                                                const jobTitle = getAssignmentJobTitle(assignment);
                                                const companyName = getAssignmentCompany(assignment);
                                                const status = getAssignmentStatus(assignment);
                                                const approvalStatus = getAdminApprovalStatus(assignment);
                                                const assignedAt = getAssignedAt(assignment);
                                                const initials = getInitials(workerName);
                                                return (_jsxs("tr", { className: "border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]", children: [_jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white", style: {
                                                                            backgroundColor: avatarPalette[getHash(workerName) % avatarPalette.length],
                                                                        }, children: initials }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-[#0F2240]", children: workerName }), _jsx("p", { className: "text-xs text-[#6B82A8]", children: workerRole })] })] }) }), _jsx("td", { className: "px-6 py-4 font-medium text-[#0F2240]", children: jobTitle }), _jsx("td", { className: "px-6 py-4 text-[#0F2240]", children: companyName }), _jsx("td", { className: "px-6 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${getStatusTone(status)}`, children: status }) }), _jsx("td", { className: "px-6 py-4 text-sm text-[#0F2240]", children: assignedAt }), _jsx("td", { className: "px-6 py-4", children: approvalStatus === 'PENDING' ? (_jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx("button", { type: "button", onClick: () => handleReject(assignment.id), disabled: isRejectAssign, className: "rounded-lg border border-[#D1DCF0] px-4 py-1.5 text-xs font-medium text-[#0F2240] transition hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", children: "Reject" }), _jsx("button", { type: "button", onClick: () => handleApprove(assignment.id), disabled: isApproveAssign, className: "rounded-lg bg-[#1E5FA8] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#163F72] disabled:cursor-not-allowed disabled:opacity-50", children: "Approve" })] })) : (_jsx("span", { className: "text-xs text-[#6B82A8]", children: approvalStatus })) })] }, assignment.id));
                                            })] })] }) }), totalPages > 1 && (_jsxs("div", { className: "flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("p", { className: "text-sm text-[#6B82A8]", children: ["Showing ", startIndex, " to ", endIndex, " of ", assignments.length, " assignments"] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: () => setCurrentPage(Math.max(1, safeCurrentPage - 1)), className: "flex h-9 w-9 items-center justify-center rounded-lg border border-[#D1DCF0] text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === 1, "aria-label": "Previous page", children: _jsx(ChevronLeft, { className: "h-4 w-4" }) }), getPaginationRange(safeCurrentPage, totalPages).map((page) => (_jsx("button", { type: "button", onClick: () => setCurrentPage(page), className: page === safeCurrentPage
                                            ? 'h-9 w-9 rounded-lg bg-[#1E5FA8] text-sm text-white'
                                            : 'h-9 w-9 rounded-lg border border-[#D1DCF0] text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]', children: page }, page))), _jsx("button", { type: "button", onClick: () => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1)), className: "flex h-9 w-9 items-center justify-center rounded-lg border border-[#D1DCF0] text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === totalPages, "aria-label": "Next page", children: _jsx(ChevronRight, { className: "h-4 w-4" }) })] })] }))] }), _jsxs("section", { className: "grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]", children: [_jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-6", children: [_jsx("h3", { className: "text-lg font-semibold text-[#0F2240]", children: "System Performance Overview" }), _jsx("p", { className: "mt-1 text-sm text-[#6B82A8]", children: "Average assignment processing time: 14.2 minutes" }), _jsx("div", { className: "mt-5 w-full", style: { height: 160 }, children: _jsx(ResponsiveContainer, { width: "99%", height: 160, children: _jsxs(BarChart, { data: performanceData, margin: { top: 10, right: 0, left: 0, bottom: 0 }, children: [_jsx(XAxis, { hide: true }), _jsx(YAxis, { domain: [0, 100], hide: true }), _jsx(Bar, { dataKey: "value", barSize: 18, radius: [4, 4, 0, 0], isAnimationActive: false, children: performanceData.map((entry, index) => (_jsx(Cell, { fill: index % 2 === 0 ? '#1E5FA8' : '#C7D9F0' }, entry.id))) })] }) }) })] }), _jsxs("div", { className: "rounded-[12px] bg-[#1E5FA8] p-6", children: [_jsx(Zap, { className: "h-8 w-8 text-white" }), _jsx("h3", { className: "mt-3 text-2xl font-bold text-white", children: "Fast Assign" }), _jsx("p", { className: "mt-2 text-sm text-white/70", children: "Let our system suggest the most optimal worker based on proximity and skill set." }), _jsx("button", { type: "button", onClick: () => setAssignModal(true), className: "mt-4 w-full rounded-lg border border-white/40 px-4 py-2.5 text-center text-sm text-white transition hover:bg-white/10", children: "Start Intelligent Matching" })] })] }), _jsx(Dialog, { open: assignModal, onOpenChange: () => setAssignModal(false), children: _jsxs(DialogContent, { className: "sm:max-w-[400px]", children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: "Assign Job" }) }), _jsxs("div", { className: "mt-2 space-y-4", children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "worker", children: "Select Worker" }), _jsxs(Select, { value: activeWorkerId, onValueChange: (value) => setAssignedWorkerId(value), children: [_jsx(SelectTrigger, { id: "worker", className: "w-full", children: _jsx(SelectValue, { placeholder: "Select a worker" }) }), _jsx(SelectContent, { children: workers.map((worker) => (_jsx(SelectItem, { value: worker.id, children: worker.user.fullName }, worker.id))) })] })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "job", children: "Select Job" }), _jsxs(Select, { value: activeJobId, onValueChange: (value) => setAssignedJobId(value), children: [_jsx(SelectTrigger, { id: "job", className: "w-full", children: _jsx(SelectValue, { placeholder: "Select a job" }) }), _jsx(SelectContent, { children: jobs.map((job) => (_jsx(SelectItem, { value: job.id, children: getJobTitle(job) }, job.id))) })] })] })] }), _jsx(DialogFooter, { className: "mt-4", children: _jsx(Button, { onClick: handleAssignJob, disabled: isAssignPending || !activeWorkerId || !activeJobId, className: "w-full", children: isAssignPending ? 'Assigning...' : 'Assign Job' }) })] }) })] }));
}
function PillSelect({ icon, placeholder, value, onValueChange, options, }) {
    return (_jsxs(Select, { value: value || 'ALL', onValueChange: onValueChange, children: [_jsx(SelectTrigger, { className: "h-auto rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-4 py-2 text-sm text-[#0F2240] hover:bg-[#E8F0FB]", children: _jsxs("span", { className: "flex items-center gap-2", children: [icon, _jsx(SelectValue, { placeholder: placeholder })] }) }), _jsx(SelectContent, { children: options.map((option) => (_jsx(SelectItem, { value: option.value, children: option.label }, option.value))) })] }));
}
const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];
function getWorkerName(assignment) {
    const dynamicAssignment = assignment;
    const worker = dynamicAssignment.worker;
    const workerUser = worker && typeof worker.user === 'object'
        ? worker.user
        : null;
    const candidate = (typeof workerUser?.fullName === 'string' ? workerUser.fullName : null) ??
        (typeof worker?.fullName === 'string' ? worker.fullName : null) ??
        (typeof assignment.workerId === 'string' ? assignment.workerId : null);
    return candidate?.trim() || 'Unknown Worker';
}
function getWorkerRole(assignment) {
    const dynamicAssignment = assignment;
    const worker = dynamicAssignment.worker;
    const candidate = (typeof worker?.trade === 'string' ? worker.trade : null) ??
        (typeof worker?.role === 'string' ? worker.role : null);
    return candidate?.trim() || 'Worker';
}
function getAssignmentJobTitle(assignment) {
    const dynamicAssignment = assignment;
    const job = dynamicAssignment.job;
    const candidate = (typeof job?.title === 'string' ? job.title : null) ??
        (typeof dynamicAssignment.jobTitle === 'string'
            ? dynamicAssignment.jobTitle
            : null) ??
        (typeof assignment.jobId === 'string' ? assignment.jobId : null);
    return candidate?.trim() || 'Untitled Job';
}
function getAssignmentCompany(assignment) {
    const dynamicAssignment = assignment;
    const assignmentCompany = dynamicAssignment.company;
    const job = dynamicAssignment.job;
    const jobCompany = job?.company;
    const jobCompanyUser = jobCompany && typeof jobCompany.user === 'object'
        ? jobCompany.user
        : null;
    const candidate = (typeof assignmentCompany?.name === 'string' ? assignmentCompany.name : null) ??
        (typeof jobCompany?.name === 'string' ? jobCompany.name : null) ??
        (typeof jobCompanyUser?.fullName === 'string' ? jobCompanyUser.fullName : null);
    return candidate?.trim() || 'Unknown';
}
function getAssignmentStatus(assignment) {
    const dynamicAssignment = assignment;
    const statusCandidate = (typeof dynamicAssignment.status === 'string' ? dynamicAssignment.status : null) ??
        (typeof dynamicAssignment.assignmentStatus === 'string'
            ? dynamicAssignment.assignmentStatus
            : null);
    return (statusCandidate?.trim() || 'PENDING').toUpperCase();
}
function getAdminApprovalStatus(assignment) {
    const dynamicAssignment = assignment;
    const candidate = (typeof dynamicAssignment.adminApproval === 'string'
        ? dynamicAssignment.adminApproval
        : null) ??
        (typeof dynamicAssignment.adminApproved === 'string'
            ? dynamicAssignment.adminApproved
            : null);
    return (candidate?.trim() || 'PENDING').toUpperCase();
}
function getAssignedAt(assignment) {
    const dynamicAssignment = assignment;
    const candidate = (typeof dynamicAssignment.appliedAt === 'string' ? dynamicAssignment.appliedAt : null) ??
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
function getStatusTone(status) {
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
function getPaginationRange(currentPage, totalPages) {
    const visiblePages = 5;
    let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
    const endPage = Math.min(startPage + visiblePages - 1, totalPages);
    if (endPage - startPage + 1 < visiblePages) {
        startPage = Math.max(endPage - visiblePages + 1, 1);
    }
    return Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index);
}
function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return 'WK';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}
function getHash(value) {
    return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}
function getJobTitle(job) {
    const dynamicJob = job;
    const candidate = (typeof dynamicJob.title === 'string' ? dynamicJob.title : null) ??
        (typeof dynamicJob.name === 'string' ? dynamicJob.name : null);
    return candidate?.trim() || 'Job';
}
