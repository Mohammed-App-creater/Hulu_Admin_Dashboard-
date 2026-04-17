import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight, Filter, Plus, ShieldCheck, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateWorker, useWorkers } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useMemo, useState } from 'react';
import RegisterWorkerDialog from '@/components/modal/WorkerModal';
import { GenericFiltersUI } from '@/components/GenericFiltersUi';
import { WorkerDetails } from '@/components/Worker/WorkerDetail';
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis, } from 'recharts';
const weeklyData = [
    { day: 'Mon', value: 40 },
    { day: 'Tue', value: 55 },
    { day: 'Wed', value: 85 },
    { day: 'Thu', value: 60 },
    { day: 'Fri', value: 45 },
    { day: 'Sat', value: 30 },
    { day: 'Sun', value: 20 },
];
const topRoles = [
    { role: 'Pipe Fitter', count: 342, pct: 85 },
    { role: 'Electrician', count: 201, pct: 50 },
    { role: 'Mason', count: 134, pct: 33 },
    { role: 'Welder', count: 98, pct: 24 },
];
const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];
const BAR_SEGMENTS = 6;
const pillBaseClass = 'rounded-full px-4 py-1.5 text-sm transition-colors';
export function WorkerManagement() {
    const [currentPage, setCurrentPage] = useState(1);
    const [showAllFilters, setShowAllFilters] = useState(false);
    const [sortBy, setSortBy] = useState('recent');
    const { selectedWorker, setSelectedWorker, workerFilters, setWorkerFilters } = useAdminStore();
    const [open, setOpen] = useState(false);
    const { data: workersData, isLoading, error } = useWorkers(workerFilters);
    const allWorkers = workersData || [];
    const { mutate: createWorker, isError, isSuccess } = useCreateWorker();
    const efficiencyPercent = 94.2;
    const ringRadius = 36;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringFilled = ringCircumference * (efficiencyPercent / 100);
    const pageSize = 10;
    const sortedWorkers = useMemo(() => {
        const workers = [...allWorkers];
        if (sortBy === 'name') {
            return workers.sort((a, b) => getWorkerName(a).localeCompare(getWorkerName(b)));
        }
        if (sortBy === 'experience') {
            return workers.sort((a, b) => getExperienceYears(b) - getExperienceYears(a));
        }
        return workers.sort((a, b) => {
            const aDate = getCreatedAtTimestamp(a);
            const bDate = getCreatedAtTimestamp(b);
            return bDate - aDate;
        });
    }, [allWorkers, sortBy]);
    const totalPages = Math.max(1, Math.ceil(sortedWorkers.length / pageSize));
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const paginatedWorkers = sortedWorkers.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize);
    const startIndex = sortedWorkers.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
    const endIndex = Math.min(safeCurrentPage * pageSize, sortedWorkers.length);
    const handleCloseModal = () => {
        setOpen(false);
    };
    const handleSubmit = (data) => {
        createWorker(data);
        if (isSuccess || isError) {
            setOpen(false);
        }
    };
    const workerFilterOptions = [
        { key: 'q', label: 'Search', type: 'search' },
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
    ];
    const statusFilterPills = [
        { id: 'ACTIVE', label: 'Active', apiStatus: 'ACTIVE' },
        { id: 'ON_LEAVE', label: 'On Leave', apiStatus: 'INACTIVE' },
        { id: 'PENDING', label: 'Pending', apiStatus: 'PENDING' },
    ];
    const selectedStatusPill = workerFilters.status === 'PENDING'
        ? 'PENDING'
        : workerFilters.status === 'INACTIVE'
            ? 'ON_LEAVE'
            : 'ACTIVE';
    if (error) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-[#0F2240]", children: "Worker Management" }), _jsx("p", { className: "mt-2 text-sm text-[#6B82A8]", children: "There was an error loading worker data. Please try again." })] }), _jsx("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-8 text-center", children: _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold text-destructive", children: "Error Loading Workers" }), _jsx("p", { className: "mt-2 text-[#6B82A8]", children: "Worker Management data is currently unavailable." })] }) })] }));
    }
    return (_jsxs("div", { className: "space-y-6 overflow-x-hidden", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 md:flex-row md:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-[#0F2240]", children: "Worker Management" }), _jsxs("div", { className: "mt-2 flex items-baseline", children: [_jsx("span", { className: "text-lg font-semibold text-[#1E5FA8]", children: allWorkers.length }), _jsx("span", { className: "ml-2 text-xs uppercase tracking-widest text-[#6B82A8]", children: "Active Workers Enrolled" })] })] }), _jsxs(Button, { onClick: () => setOpen(true), className: "h-auto self-start rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-white hover:bg-[#184f8c] md:self-auto", children: [_jsx(Plus, { className: "h-4 w-4" }), "Add Worker"] })] }), _jsxs("section", { className: "grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]", children: [_jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-6", children: [_jsx("div", { className: "mb-4", children: _jsx("h2", { className: "text-xs uppercase tracking-widest text-[#6B82A8]", children: "Weekly Availability" }) }), _jsx("div", { className: "w-full", style: { height: 200 }, children: _jsx(ResponsiveContainer, { width: "99%", height: 200, children: _jsxs(BarChart, { data: weeklyData, barSize: 36, margin: { top: 10, right: 10, left: -20, bottom: 0 }, children: [_jsx(YAxis, { domain: [0, 100], hide: true }), _jsx(XAxis, { dataKey: "day", axisLine: false, tickLine: false, tick: { fill: '#6B82A8', fontSize: 12 } }), _jsx(Bar, { dataKey: "value", radius: [4, 4, 0, 0], isAnimationActive: false, children: weeklyData.map((entry, index) => (_jsx(Cell, { fill: entry.day === 'Wed' ? '#1E5FA8' : '#C7D9F0' }, `cell-${index}`))) })] }) }) })] }), _jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-[#F7F9FC] p-5", children: [_jsx("p", { className: "text-xs uppercase tracking-widest text-[#6B82A8]", children: "Top Role" }), _jsx("p", { className: "mt-2 text-2xl font-bold text-[#0F2240]", children: "Pipe Fitter" }), _jsx("p", { className: "mt-1 text-sm text-[#6B82A8]", children: "342 Personnel" }), _jsx("div", { className: "mt-4 space-y-2", children: topRoles.map((roleItem) => (_jsxs("div", { children: [_jsxs("div", { className: "mb-0.5 flex justify-between text-xs", children: [_jsx("span", { className: "text-[#0F2240]", children: roleItem.role }), _jsx("span", { className: "text-[#6B82A8]", children: roleItem.count })] }), _jsx("div", { className: "h-1.5 rounded-full bg-[#E8F0FB]", children: _jsx("div", { className: "h-1.5 rounded-full bg-[#1E5FA8]", style: { width: `${roleItem.pct}%` } }) })] }, roleItem.role))) })] }), _jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-[#F7F9FC] p-5", children: [_jsx("p", { className: "text-xs uppercase tracking-widest text-[#6B82A8]", children: "Efficiency" }), _jsx("div", { className: "my-3 flex justify-center", children: _jsxs("svg", { width: "100", height: "100", viewBox: "0 0 100 100", children: [_jsx("circle", { cx: "50", cy: "50", r: ringRadius, fill: "none", stroke: "#E8F0FB", strokeWidth: "8" }), _jsx("circle", { cx: "50", cy: "50", r: ringRadius, fill: "none", stroke: "#1E5FA8", strokeWidth: "8", strokeDasharray: `${ringFilled} ${ringCircumference}`, strokeLinecap: "round", transform: "rotate(-90 50 50)" }), _jsx("text", { x: "50", y: "54", textAnchor: "middle", fontSize: "16", fontWeight: "bold", fill: "#0F2240", children: "94.2%" })] }) }), _jsxs("div", { className: "mt-2 flex justify-between text-xs", children: [_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-semibold text-[#0F2240]", children: "98%" }), _jsx("div", { className: "text-[#6B82A8]", children: "On Time" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-semibold text-[#0F2240]", children: "2.1%" }), _jsx("div", { className: "text-[#6B82A8]", children: "Absent" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-semibold text-[#0F2240]", children: "3%" }), _jsx("div", { className: "text-[#6B82A8]", children: "vs last mo." })] })] }), _jsx("p", { className: "mt-1 text-sm text-[#6B82A8]", children: "Last 30 days avg." })] })] })] }), _jsxs("section", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-4", children: [_jsxs("div", { className: "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs(Button, { type: "button", variant: "outline", onClick: () => setShowAllFilters((prev) => !prev), className: "h-auto rounded-full border-[#D1DCF0] px-4 py-1.5 text-sm text-[#0F2240] hover:bg-[#F7F9FC]", children: [_jsx(Filter, { className: "mr-2 h-4 w-4 text-[#6B82A8]" }), "All Filters"] }), statusFilterPills.map((pill) => {
                                        const isActive = selectedStatusPill === pill.id;
                                        return (_jsx("button", { type: "button", onClick: () => {
                                                setCurrentPage(1);
                                                setWorkerFilters({
                                                    ...workerFilters,
                                                    status: pill.apiStatus,
                                                });
                                            }, className: isActive
                                                ? `${pillBaseClass} bg-[#1E5FA8] text-white`
                                                : `${pillBaseClass} border border-[#D1DCF0] bg-white text-[#6B82A8] hover:bg-[#F7F9FC]`, children: pill.label }, pill.id));
                                    })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("label", { htmlFor: "worker-sort", className: "text-sm text-[#6B82A8]", children: "Sort by:" }), _jsxs("select", { id: "worker-sort", value: sortBy, onChange: (event) => {
                                            setCurrentPage(1);
                                            setSortBy(event.target.value);
                                        }, className: "rounded-lg border border-[#D1DCF0] bg-white px-3 py-2 text-sm text-[#0F2240] outline-none focus:ring-2 focus:ring-[#C7D9F0]", children: [_jsx("option", { value: "recent", children: "Recently Added" }), _jsx("option", { value: "name", children: "Name (A-Z)" }), _jsx("option", { value: "experience", children: "Most Experienced" })] })] })] }), showAllFilters && (_jsx("div", { className: "mt-4 border-t border-[#D1DCF0] pt-4", children: _jsx(GenericFiltersUI, { filters: workerFilters, onFiltersChange: (nextFilters) => {
                                setCurrentPage(1);
                                setWorkerFilters(nextFilters);
                            }, onClearFilters: () => {
                                setCurrentPage(1);
                                setWorkerFilters({});
                            }, filterOptions: workerFilterOptions }) }))] }), _jsxs("section", { className: "overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full border-collapse", children: [_jsx("thead", { children: _jsx("tr", { className: "border-b border-[#D1DCF0]", children: [
                                            'Worker',
                                            'Professional Role',
                                            'Skills',
                                            'Experience',
                                            'Availability',
                                            '',
                                        ].map((header) => (_jsx("th", { className: "px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: header }, header || 'chevron'))) }) }), _jsxs("tbody", { children: [isLoading && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-6 py-8 text-center text-[#6B82A8]", children: "Loading workers..." }) })), !isLoading && paginatedWorkers.length === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-6 py-8 text-center text-[#6B82A8]", children: "No workers found." }) })), !isLoading &&
                                            paginatedWorkers.map((worker) => {
                                                const workerName = getWorkerName(worker);
                                                const workerEmail = getWorkerEmail(worker);
                                                const role = getWorkerRole(worker);
                                                const skills = getWorkerSkills(worker);
                                                const experience = formatExperience(getWorkerExperience(worker));
                                                const availabilityScore = getAvailabilityScore(worker);
                                                const filledSegments = Math.max(0, Math.min(BAR_SEGMENTS, Math.round((availabilityScore / 100) * BAR_SEGMENTS)));
                                                return (_jsxs("tr", { onClick: () => setSelectedWorker(worker), className: "cursor-pointer border-b border-[#F0F4FA] hover:bg-[#F7F9FC]", children: [_jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white", style: {
                                                                            backgroundColor: avatarPalette[getHash(workerName) % avatarPalette.length],
                                                                        }, children: getInitials(workerName) }), _jsxs("div", { children: [_jsx("p", { className: "font-medium text-[#0F2240]", children: workerName }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: workerEmail })] })] }) }), _jsx("td", { className: "px-6 py-4 text-[#0F2240]", children: role }), _jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "flex flex-wrap gap-2", children: skills.slice(0, 2).map((skill) => (_jsx("span", { className: "rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-2.5 py-1 text-xs text-[#1E5FA8]", children: skill }, `${worker.id}-${skill}`))) }) }), _jsx("td", { className: "px-6 py-4 text-[#0F2240]", children: experience }), _jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "flex items-end gap-0.5", children: Array.from({ length: BAR_SEGMENTS }).map((_, index) => (_jsx("div", { style: { width: 10, height: 16, borderRadius: 3 }, className: index < filledSegments ? 'bg-[#1E5FA8]' : 'bg-[#D1DCF0]' }, `${worker.id}-availability-${index}`))) }) }), _jsx("td", { className: "px-6 py-4", children: _jsx("button", { type: "button", onClick: (event) => {
                                                                    event.stopPropagation();
                                                                    setSelectedWorker(worker);
                                                                }, className: "text-[#6B82A8] transition-colors hover:text-[#1E5FA8]", "aria-label": `Open details for ${workerName}`, children: _jsx(ChevronRight, { className: "h-4 w-4" }) }) })] }, worker.id));
                                            })] })] }) }), _jsxs("div", { className: "flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("p", { className: "text-sm text-[#6B82A8]", children: ["Showing ", startIndex, " to ", endIndex, " of ", sortedWorkers.length, " workers"] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: () => setCurrentPage(Math.max(1, safeCurrentPage - 1)), className: "flex h-8 w-8 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === 1, "aria-label": "Previous page", children: _jsx(ChevronLeft, { className: "h-4 w-4" }) }), getPaginationRange(safeCurrentPage, totalPages).map((page) => (_jsx("button", { type: "button", onClick: () => setCurrentPage(page), className: page === safeCurrentPage
                                            ? 'h-8 w-8 rounded-lg bg-[#1E5FA8] text-sm text-white'
                                            : 'h-8 w-8 rounded-lg text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]', children: page }, page))), _jsx("button", { type: "button", onClick: () => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1)), className: "flex h-8 w-8 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === totalPages, "aria-label": "Next page", children: _jsx(ChevronRight, { className: "h-4 w-4" }) })] })] })] }), _jsxs("section", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-6", children: [_jsxs("div", { className: "mb-2 flex items-center gap-2", children: [_jsx("div", { className: "rounded-lg bg-[#F0F4FA] p-2 text-[#1E5FA8]", children: _jsx(ShieldCheck, { className: "h-4 w-4" }) }), _jsx("h3", { className: "font-semibold text-[#0F2240]", children: "Certification Status" })] }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "92% of active workers have completed their annual safety renewal. 42 pending reviews this week." })] }), _jsxs("div", { className: "rounded-[12px] bg-[#0F2240] p-6", children: [_jsx("h3", { className: "text-xl font-bold text-white", children: "Resource Planning" }), _jsx("p", { className: "mt-3 text-sm text-white/70", children: "Our data suggests hiring more specialists in key trades to meet upcoming project demand." }), _jsx(Button, { type: "button", variant: "outline", className: "mt-5 rounded-lg border border-white/40 bg-transparent px-4 py-2 text-sm text-white hover:bg-white/10 hover:text-white", children: "REVIEW PROJECTIONS" })] })] }), _jsx(WorkerDetails, { worker: selectedWorker, open: !!selectedWorker, onClose: () => setSelectedWorker(null) }), _jsx(RegisterWorkerDialog, { open: open, onOpenChange: handleCloseModal, onSubmit: handleSubmit, isSubmitting: false, isCreate: true, workerId: "" })] }));
}
function getPaginationRange(currentPage, totalPages) {
    const visiblePages = 5;
    let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
    let endPage = Math.min(startPage + visiblePages - 1, totalPages);
    if (endPage - startPage + 1 < visiblePages) {
        startPage = Math.max(endPage - visiblePages + 1, 1);
    }
    return Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index);
}
function getWorkerName(worker) {
    const dynamicWorker = worker;
    const nameCandidate = worker.user?.fullName ??
        (typeof dynamicWorker.fullName === 'string' ? dynamicWorker.fullName : null) ??
        (typeof dynamicWorker.name === 'string' ? dynamicWorker.name : null);
    return nameCandidate?.trim() || 'Unknown Worker';
}
function getWorkerEmail(worker) {
    const dynamicWorker = worker;
    const emailCandidate = worker.user?.email ??
        (typeof dynamicWorker.email === 'string' ? dynamicWorker.email : null);
    return emailCandidate?.trim() || 'No email provided';
}
function getWorkerRole(worker) {
    const dynamicWorker = worker;
    const roleCandidate = (typeof dynamicWorker.trade === 'string' ? dynamicWorker.trade : null) ??
        (typeof dynamicWorker.role === 'string' ? dynamicWorker.role : null) ??
        (typeof dynamicWorker.profession === 'string'
            ? dynamicWorker.profession
            : null) ??
        worker.professionalRole;
    return roleCandidate?.trim() || 'Worker';
}
function getWorkerSkills(worker) {
    if (Array.isArray(worker.skills) && worker.skills.length > 0) {
        return worker.skills;
    }
    return [getWorkerRole(worker)];
}
function getWorkerExperience(worker) {
    const dynamicWorker = worker;
    const yearsOfExperience = dynamicWorker.yearsOfExperience;
    if (typeof yearsOfExperience === 'number' ||
        typeof yearsOfExperience === 'string') {
        return yearsOfExperience;
    }
    if (typeof worker.experience === 'number' || typeof worker.experience === 'string') {
        return worker.experience;
    }
    if (typeof dynamicWorker.experience === 'number' ||
        typeof dynamicWorker.experience === 'string') {
        return dynamicWorker.experience;
    }
    return null;
}
function formatExperience(experience) {
    if (experience === null || experience === undefined) {
        return '—';
    }
    if (typeof experience === 'number' && Number.isFinite(experience)) {
        return `${experience} Years`;
    }
    const rawValue = String(experience).trim();
    if (!rawValue) {
        return '—';
    }
    const numericValue = Number(rawValue);
    if (Number.isNaN(numericValue)) {
        return '—';
    }
    return `${rawValue} Years`;
}
function getExperienceYears(worker) {
    const experience = getWorkerExperience(worker);
    if (typeof experience === 'number') {
        return experience;
    }
    if (typeof experience === 'string') {
        const parsed = Number.parseFloat(experience);
        return Number.isNaN(parsed) ? 0 : parsed;
    }
    return 0;
}
function getAvailabilityScore(worker) {
    const dynamicWorker = worker;
    const directAvailability = dynamicWorker.availability;
    const directAvailabilityScore = dynamicWorker.availabilityScore;
    if (typeof directAvailability === 'number') {
        return clampPercentage(directAvailability);
    }
    if (typeof directAvailabilityScore === 'number') {
        return clampPercentage(directAvailabilityScore);
    }
    if (worker.availability &&
        typeof worker.availability === 'object' &&
        worker.availability.days &&
        typeof worker.availability.days === 'object') {
        const days = Object.values(worker.availability.days);
        const availableCount = days.filter(Boolean).length;
        return clampPercentage((availableCount / 7) * 100);
    }
    return 50;
}
function clampPercentage(value) {
    return Math.min(100, Math.max(0, value));
}
function getHash(value) {
    return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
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
function getCreatedAtTimestamp(worker) {
    const candidate = worker.user?.createdAt;
    if (!candidate) {
        return 0;
    }
    const parsed = Date.parse(candidate);
    return Number.isNaN(parsed) ? 0 : parsed;
}
