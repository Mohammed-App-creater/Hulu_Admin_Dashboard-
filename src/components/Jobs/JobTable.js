import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Edit, Eye, MoreHorizontal, Trash2, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { useDeleteJob, useUpdateJob } from '../../hooks/useApi';
import { useAdminStore } from '../../stores/adminStore';
import { toast } from 'sonner';
import JobDialog from '../modal/JobModal';
import { useState } from 'react';
import { JobDetails } from './JobDetails';
const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];
export function JobTable({ jobs, isLoading }) {
    const { setSelectedJob, selectedJob } = useAdminStore();
    const deleteJob = useDeleteJob();
    const [visible, setVisible] = useState(false);
    const [openDetail, setOpenDetail] = useState(false);
    const { mutate: updateJob, isPending } = useUpdateJob();
    const onSubmit = (data, id) => {
        if (id) {
            updateJob({ data, id });
        }
        setVisible(false);
    };
    const handleDelete = async (job) => {
        try {
            await deleteJob.mutateAsync(job.id);
            toast('Job Deleted', {
                description: `${getJobTitle(job)} has been deleted.`,
            });
        }
        catch {
            toast('Error', {
                description: 'Failed to delete job. Please try again.',
            });
        }
    };
    if (isLoading) {
        return _jsx("div", { className: "px-6 py-8 text-center text-[#6B82A8]", children: "Loading jobs..." });
    }
    if (jobs.length === 0) {
        return _jsx("div", { className: "px-6 py-8 text-center text-[#6B82A8]", children: "No jobs found." });
    }
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full border-collapse", children: [_jsx("thead", { children: _jsx("tr", { className: "border-b border-[#D1DCF0] bg-[#F7F9FC]", children: [
                                    'JOB TITLE & ID',
                                    'COMPANY',
                                    'STATUS',
                                    'SKILLS REQUIRED',
                                    'TYPE',
                                    'APPLICATIONS',
                                    'ACTION',
                                ].map((header) => (_jsx("th", { className: "px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: header }, header))) }) }), _jsx("tbody", { children: jobs.map((job) => {
                                const title = getJobTitle(job);
                                const location = getJobLocation(job);
                                const status = getJobStatus(job);
                                const companyName = getCompanyName(job);
                                const companyInitials = getInitials(companyName);
                                const skills = getJobSkills(job);
                                const jobType = getJobType(job);
                                const applicationsCount = getApplicationsCount(job);
                                const ref = getReferenceId(job.id || title);
                                const statusTone = getStatusTone(status);
                                const statusLabel = formatLabel(status, 'Pending').toUpperCase();
                                return (_jsxs("tr", { className: "cursor-pointer border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]", onClick: () => setSelectedJob(job), children: [_jsxs("td", { className: "px-6 py-5", children: [_jsx("p", { className: "text-base font-semibold text-[#0F2240]", children: title }), _jsxs("p", { className: "mt-0.5 text-xs text-[#6B82A8]", children: [ref, " \u2022 ", location] })] }), _jsx("td", { className: "px-6 py-5", children: _jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white", style: {
                                                            backgroundColor: avatarPalette[getHash(companyName) % avatarPalette.length],
                                                        }, children: companyInitials }), _jsx("span", { className: "text-[#0F2240]", children: companyName })] }) }), _jsx("td", { className: "px-6 py-5", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${statusTone.className}`, children: statusLabel }) }), _jsx("td", { className: "px-6 py-5", children: _jsxs("div", { className: "flex flex-wrap gap-1.5", children: [skills.slice(0, 2).map((skill) => (_jsx("span", { className: "rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-2 py-0.5 text-xs text-[#0F2240]", children: skill }, `${job.id}-${skill}`))), skills.length > 2 && (_jsxs("span", { className: "rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-2 py-0.5 text-xs text-[#1E5FA8]", children: ["+", skills.length - 2] }))] }) }), _jsx("td", { className: "px-6 py-5 text-[#0F2240]", children: jobType }), _jsx("td", { className: "px-6 py-5 text-base font-semibold text-[#0F2240]", children: applicationsCount }), _jsx("td", { className: "px-6 py-5", onClick: (event) => {
                                                event.stopPropagation();
                                            }, children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", className: "text-[#6B82A8] hover:bg-[#F0F4FA] hover:text-[#1E5FA8]", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", children: [_jsx(DropdownMenuLabel, { children: "Actions" }), _jsxs(DropdownMenuItem, { onClick: () => {
                                                                    setSelectedJob(job);
                                                                    setOpenDetail(true);
                                                                }, children: [_jsx(Eye, { className: "mr-2 h-4 w-4" }), "View Details"] }), _jsxs(DropdownMenuItem, { onClick: () => {
                                                                    setSelectedJob(job);
                                                                    setVisible(true);
                                                                }, children: [_jsx(Edit, { className: "mr-2 h-4 w-4" }), "Edit"] }), _jsx(DropdownMenuSeparator, {}), _jsxs(DropdownMenuItem, { onClick: () => handleDelete(job), className: "text-destructive", children: [_jsx(Trash2, { className: "mr-2 h-4 w-4" }), "Delete Job"] })] })] }) })] }, job.id));
                            }) })] }) }), _jsx(JobDialog, { open: visible, onOpenChange: () => setVisible(false), onSubmit: onSubmit, isSubmitting: isPending, initialData: selectedJob }), _jsx(JobDetails, { job: selectedJob, open: openDetail, onClose: () => setOpenDetail(false) })] }));
}
function getJobTitle(job) {
    const dynamicJob = job;
    const candidate = (typeof dynamicJob.title === 'string' ? dynamicJob.title : null) ??
        (typeof dynamicJob.name === 'string' ? dynamicJob.name : null) ??
        (typeof dynamicJob.position === 'string' ? dynamicJob.position : null);
    return candidate?.trim() || 'Untitled Job';
}
function getJobLocation(job) {
    const dynamicJob = job;
    const candidate = (typeof dynamicJob.location === 'string' ? dynamicJob.location : null) ??
        (typeof dynamicJob.jobLocation === 'string' ? dynamicJob.jobLocation : null) ??
        (typeof dynamicJob.city === 'string' ? dynamicJob.city : null);
    return candidate?.trim() || 'Remote';
}
function getJobStatus(job) {
    const dynamicJob = job;
    const candidate = (typeof dynamicJob.status === 'string' ? dynamicJob.status : null) ?? 'PENDING';
    return candidate.trim() || 'PENDING';
}
function getCompanyName(job) {
    const dynamicJob = job;
    const companyCandidate = dynamicJob.company && typeof dynamicJob.company === 'object'
        ? dynamicJob.company.name
        : null;
    const candidate = (typeof companyCandidate === 'string' ? companyCandidate : null) ??
        (typeof dynamicJob.companyName === 'string' ? dynamicJob.companyName : null) ??
        (dynamicJob.company &&
            typeof dynamicJob.company === 'object' &&
            typeof dynamicJob.company.user?.fullName === 'string'
            ? dynamicJob.company.user.fullName
            : null);
    return candidate?.trim() || 'Unknown';
}
function getJobSkills(job) {
    const dynamicJob = job;
    const rawSkills = dynamicJob.requiredSkills ??
        dynamicJob.skills ??
        dynamicJob.skillSet ??
        [];
    if (Array.isArray(rawSkills)) {
        return rawSkills
            .map((skill) => String(skill).trim())
            .filter(Boolean);
    }
    return [];
}
function getJobType(job) {
    const dynamicJob = job;
    const candidate = (typeof dynamicJob.jobType === 'string' ? dynamicJob.jobType : null) ??
        (typeof dynamicJob.type === 'string' ? dynamicJob.type : null) ??
        (typeof dynamicJob.employmentType === 'string'
            ? dynamicJob.employmentType
            : null);
    return candidate?.trim() || 'N/A';
}
function getApplicationsCount(job) {
    const dynamicJob = job;
    const countCandidates = [dynamicJob.applicationsCount, dynamicJob.applications];
    for (const candidate of countCandidates) {
        if (typeof candidate === 'number' && Number.isFinite(candidate)) {
            return candidate;
        }
        if (typeof candidate === 'string') {
            const parsed = Number(candidate);
            if (!Number.isNaN(parsed)) {
                return parsed;
            }
        }
        if (Array.isArray(candidate)) {
            return candidate.length;
        }
    }
    return 0;
}
function getStatusTone(status) {
    const normalizedStatus = status.toLowerCase();
    if (normalizedStatus === 'active') {
        return { className: 'bg-[#E8F0FB] text-[#1E5FA8]' };
    }
    if (normalizedStatus === 'closed' || normalizedStatus === 'cancelled') {
        return { className: 'bg-[#F0F0F0] text-[#6B82A8]' };
    }
    return { className: 'bg-[#FEF9E7] text-[#B7770D]' };
}
function formatLabel(value, fallback) {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
        return fallback;
    }
    return `${trimmedValue.charAt(0).toUpperCase()}${trimmedValue
        .slice(1)
        .toLowerCase()}`;
}
function getHash(value) {
    return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}
function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return 'UN';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}
function getReferenceId(value) {
    const hash = Math.abs(getHash(value) * 157) % 1000000;
    return `REF-${String(hash).padStart(6, '0')}`;
}
