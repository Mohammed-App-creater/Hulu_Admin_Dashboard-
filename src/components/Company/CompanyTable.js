import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { format } from 'date-fns';
import { CheckCircle, Clock, Edit, Eye, MoreHorizontal, Power, PowerOff, XCircle, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { useAdminStore } from '../../stores/adminStore';
import CompanyRegisterModal from '../modal/companyModal';
import { useState } from 'react';
import { useUserStatusToggle } from '@/hooks/useStatusToggler';
import { useUserVerificationToggler } from '@/hooks/useUserVerificationToggler';
export function CompanyTable({ companies, isLoading, }) {
    const { setSelectedUser } = useAdminStore();
    const [open, setOpen] = useState(false);
    const [selectCompany, setSelectCompany] = useState({
        companyLogo: '',
        businessLocation: '',
        verificationDocuments: [],
    });
    const { handleStatusToggle } = useUserStatusToggle();
    const { handleReject, handleApprove } = useUserVerificationToggler();
    const handleEdit = () => { };
    const rows = companies ?? [];
    if (isLoading) {
        return (_jsx("div", { className: "px-6 py-8 text-center text-[#6B82A8]", children: "Loading companies..." }));
    }
    if (rows.length === 0) {
        return (_jsx("div", { className: "px-6 py-8 text-center text-[#6B82A8]", children: "No companies found." }));
    }
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full border-collapse", children: [_jsx("thead", { children: _jsx("tr", { className: "border-b border-[#D1DCF0] bg-[#F7F9FC]", children: [
                                    'COMPANY NAME',
                                    'INDUSTRY',
                                    'STATUS',
                                    'VERIFICATION',
                                    'POSTED JOBS',
                                    'DATE JOINED',
                                    '',
                                ].map((header) => (_jsx("th", { className: "px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: header }, header || 'actions'))) }) }), _jsx("tbody", { children: rows.map((company) => {
                                const displayName = getCompanyDisplayName(company);
                                const companyIndustry = getCompanyIndustry(company);
                                const status = getCompanyStatus(company);
                                const verification = getCompanyVerification(company);
                                const postedJobs = getCompanyPostedJobs(company);
                                const joinedDate = getCompanyJoinDate(company);
                                const companyUser = getCompanyUser(company);
                                const statusTone = getStatusTone(status);
                                const verificationTone = getVerificationTone(verification);
                                const statusLabel = formatLabel(status, 'Pending').toUpperCase();
                                const verificationLabel = formatLabel(verification, 'Pending');
                                const initials = displayName
                                    .split(' ')
                                    .slice(0, 2)
                                    .map((w) => w[0] ?? '')
                                    .join('')
                                    .toUpperCase();
                                const companyId = getCompanyIdentifier(displayName);
                                return (_jsxs("tr", { className: "cursor-pointer border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]", onClick: () => companyUser && setSelectedUser(companyUser), children: [_jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-12 w-12 items-center justify-center rounded-lg bg-[#E8F0FB] text-lg font-bold", style: {
                                                            color: avatarPalette[getHash(displayName) % avatarPalette.length],
                                                        }, children: initials }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-[#0F2240]", children: displayName }), _jsxs("p", { className: "mt-0.5 text-xs text-[#6B82A8]", children: ["ID: ", companyId] })] })] }) }), _jsx("td", { className: "px-6 py-4 text-[#0F2240]", children: companyIndustry }), _jsx("td", { className: "px-6 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${statusTone.className}`, children: statusLabel }) }), _jsx("td", { className: "px-6 py-4", children: _jsxs("span", { className: `inline-flex items-center gap-1.5 text-sm ${verificationTone.className}`, children: [verificationTone.icon, verificationLabel] }) }), _jsx("td", { className: "px-6 py-4 text-base font-bold text-[#0F2240]", children: postedJobs }), _jsxs("td", { className: "px-6 py-4 text-sm text-[#6B82A8]", children: [_jsx("p", { children: joinedDate.monthDay }), _jsx("p", { children: joinedDate.year })] }), _jsx("td", { className: "px-6 py-4", onClick: (event) => {
                                                event.stopPropagation();
                                            }, children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", className: "text-[#6B82A8] hover:bg-[#F0F4FA] hover:text-[#1E5FA8]", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", children: [_jsx(DropdownMenuLabel, { children: "Actions" }), _jsxs(DropdownMenuItem, { onClick: () => companyUser && setSelectedUser(companyUser), children: [_jsx(Eye, { className: "mr-2 h-4 w-4" }), "View Details"] }), _jsxs(DropdownMenuItem, { onClick: () => {
                                                                    setOpen(true);
                                                                    setSelectCompany({
                                                                        businessLocation: company
                                                                            .businessLocation ?? '',
                                                                        verificationDocuments: company.verificationDocuments ?? [],
                                                                        companyLogo: company.companyLogo ?? '',
                                                                    });
                                                                }, children: [_jsx(Edit, { className: "mr-2 h-4 w-4" }), "Edit Company"] }), _jsx(DropdownMenuSeparator, {}), _jsx(DropdownMenuItem, { onClick: () => companyUser && handleStatusToggle(companyUser), disabled: !companyUser, children: status.toLowerCase() === 'active' ? (_jsxs(_Fragment, { children: [_jsx(PowerOff, { className: "mr-2 h-4 w-4" }), "Deactivate"] })) : (_jsxs(_Fragment, { children: [_jsx(Power, { className: "mr-2 h-4 w-4" }), "Activate"] })) }), _jsx(DropdownMenuSeparator, {}), (verification.toLowerCase() === 'rejected' ||
                                                                verification.toLowerCase() === 'pending') && (_jsxs(DropdownMenuItem, { onClick: () => companyUser && handleApprove(companyUser), disabled: !companyUser, children: [_jsx(CheckCircle, { className: "mr-2 h-4 w-4" }), "Approve Verification"] })), (verification.toLowerCase() === 'approved' ||
                                                                verification.toLowerCase() === 'pending') && (_jsxs(DropdownMenuItem, { onClick: () => companyUser && handleReject(companyUser), disabled: !companyUser, children: [_jsx(XCircle, { className: "mr-2 h-4 w-4" }), "Reject Verification"] }))] })] }) })] }, company.id));
                            }) })] }) }), _jsx(CompanyRegisterModal, { visible: open, onClose: () => setOpen(false), onSubmit: handleEdit, isCreating: false, mode: "edit", initialData: selectCompany })] }));
}
const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];
function getCompanyDisplayName(company) {
    const companyRecord = company;
    const rawName = companyRecord.name ??
        companyRecord.companyName ??
        company.user?.email ??
        company.email ??
        'Company';
    const displayName = rawName.includes('@')
        ? rawName
            .split('@')[0]
            .replace(/[._\-]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
        : rawName;
    return displayName;
}
function getCompanyIndustry(company) {
    const dynamicCompany = company;
    const candidate = (typeof dynamicCompany.industry === 'string' ? dynamicCompany.industry : null) ??
        (typeof dynamicCompany.category === 'string' ? dynamicCompany.category : null) ??
        (typeof dynamicCompany.businessType === 'string'
            ? dynamicCompany.businessType
            : null);
    return candidate?.trim() || 'General';
}
function getCompanyStatus(company) {
    const dynamicCompany = company;
    const candidate = (typeof dynamicCompany.status === 'string' ? dynamicCompany.status : null) ??
        company.user?.status;
    return candidate?.trim() || 'INACTIVE';
}
function getCompanyVerification(company) {
    const dynamicCompany = company;
    const candidate = (typeof dynamicCompany.verificationStatus === 'string'
        ? dynamicCompany.verificationStatus
        : null) ??
        (typeof dynamicCompany.verification === 'string'
            ? dynamicCompany.verification
            : null) ??
        company.user?.verification;
    return candidate?.trim() || 'PENDING';
}
function getCompanyPostedJobs(company) {
    const dynamicCompany = company;
    const postedJobsCandidates = [
        dynamicCompany.postedJobs,
        dynamicCompany.jobCount,
        dynamicCompany.totalJobs,
    ];
    for (const candidate of postedJobsCandidates) {
        const parsed = toNumber(candidate);
        if (parsed !== null) {
            return parsed;
        }
    }
    if (Array.isArray(company.jobs)) {
        return company.jobs.length;
    }
    return 0;
}
function getCompanyJoinDate(company) {
    const dynamicCompany = company;
    const candidate = (typeof dynamicCompany.createdAt === 'string' ? dynamicCompany.createdAt : null) ??
        (typeof dynamicCompany.joinedAt === 'string' ? dynamicCompany.joinedAt : null) ??
        (typeof dynamicCompany.dateJoined === 'string'
            ? dynamicCompany.dateJoined
            : null) ??
        company.user?.createdAt;
    if (!candidate) {
        return { monthDay: '—', year: '—' };
    }
    const parsedDate = new Date(candidate);
    if (Number.isNaN(parsedDate.getTime())) {
        return { monthDay: '—', year: '—' };
    }
    return {
        monthDay: format(parsedDate, 'MMM dd'),
        year: format(parsedDate, 'yyyy'),
    };
}
function getCompanyUser(company) {
    const dynamicCompany = company;
    const userCandidate = dynamicCompany.user;
    if (userCandidate && typeof userCandidate === 'object') {
        return userCandidate;
    }
    return null;
}
function toNumber(value) {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === 'string') {
        const parsed = Number(value);
        return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
}
function getHash(value) {
    return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}
function getCompanyIdentifier(companyName) {
    const normalized = companyName.trim().toUpperCase().replace(/[^A-Z]/g, '');
    const prefix = (normalized.slice(0, 2) || 'CP').padEnd(2, 'X');
    const serial = String(Math.abs(getHash(companyName) * 97) % 100000).padStart(5, '0');
    return `${prefix}-${serial}`;
}
function getStatusTone(status) {
    const normalizedStatus = status.toLowerCase();
    if (normalizedStatus === 'active') {
        return { className: 'bg-[#E8F0FB] text-[#1E5FA8]' };
    }
    if (normalizedStatus === 'pending') {
        return { className: 'bg-[#FEF9E7] text-[#B7770D]' };
    }
    return { className: 'bg-[#EEF2F7] text-[#6B7280]' };
}
function getVerificationTone(verification) {
    const normalizedVerification = verification.toLowerCase();
    if (normalizedVerification === 'approved') {
        return {
            className: 'text-[#1E5FA8]',
            icon: _jsx(CheckCircle, { className: "h-4 w-4" }),
        };
    }
    if (normalizedVerification === 'rejected' || normalizedVerification === 'declined') {
        return {
            className: 'text-[#C0392B]',
            icon: _jsx(XCircle, { className: "h-4 w-4" }),
        };
    }
    return {
        className: 'text-[#6B82A8]',
        icon: _jsx(Clock, { className: "h-4 w-4" }),
    };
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
