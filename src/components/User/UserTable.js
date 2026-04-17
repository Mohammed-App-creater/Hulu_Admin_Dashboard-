import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { format } from 'date-fns';
import { MoreHorizontal, Eye, UserCheck, UserX, Power, PowerOff, Key, LogOut, CheckCircle, XCircle, } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { useForceLogout, useResetPassword } from '../../hooks/useApi';
import { useAdminStore } from '../../stores/adminStore';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useUserStatusToggle } from '@/hooks/useStatusToggler';
import { useUserVerificationToggler } from '@/hooks/useUserVerificationToggler';
import { cn } from '@/lib/utils';
function safeStr(v) {
    return v ?? '';
}
function safeLower(v) {
    return safeStr(v).toLowerCase();
}
function titleCaseLabel(v) {
    const t = safeStr(v);
    if (!t)
        return '?';
    return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
}
function displayName(user) {
    const n = user.fullName?.trim();
    if (n)
        return n;
    const local = user.email?.split('@')[0];
    return local || 'User';
}
function initialsFromUser(user) {
    const name = displayName(user);
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase().slice(0, 2);
    }
    const one = parts[0] || name;
    return one.slice(0, 2).toUpperCase() || '?';
}
function hashSeed(user) {
    return `${user.email ?? ''}${displayName(user)}`;
}
const AVATAR_PALETTE = [
    'bg-sky-100 text-sky-800',
    'bg-violet-100 text-violet-800',
    'bg-amber-100 text-amber-900',
    'bg-emerald-100 text-emerald-900',
    'bg-rose-100 text-rose-800',
    'bg-cyan-100 text-cyan-900',
    'bg-indigo-100 text-indigo-900',
];
function avatarPaletteClass(user) {
    const s = hashSeed(user);
    let h = 0;
    for (let i = 0; i < s.length; i++) {
        h = s.charCodeAt(i) + ((h << 5) - h);
    }
    return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
}
function formatWallet(user) {
    const b = user.wallet?.balance;
    if (b === undefined || b === null || Number.isNaN(Number(b)))
        return '—';
    return `$${Number(b).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}
function StatusCell({ status }) {
    const s = safeLower(status);
    const dot = s === 'active'
        ? 'bg-[#22C55E]'
        : s === 'pending'
            ? 'bg-amber-400'
            : 'bg-gray-400';
    return (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: cn('size-2 shrink-0 rounded-full', dot) }), _jsx("span", { className: "text-[#0F2240]", children: titleCaseLabel(status) })] }));
}
function VerificationPlain({ verification, }) {
    const x = safeLower(verification);
    if (x === 'approved' || x === 'verified')
        return _jsx("span", { className: "text-[#0F2240]", children: "Verified" });
    if (x === 'pending')
        return (_jsx("span", { className: "font-medium text-[#E8A020]", children: "Pending" }));
    if (x === 'rejected')
        return _jsx("span", { className: "font-medium text-red-600", children: "Rejected" });
    return _jsx("span", { className: "text-[#0F2240]", children: titleCaseLabel(verification) });
}
const checkboxBrand = 'border-[#D1DCF0] data-[state=checked]:border-[#1E5FA8] data-[state=checked]:bg-[#1E5FA8] data-[state=checked]:text-white';
const thClass = 'border-0 bg-transparent px-6 pb-3 pt-0 text-xs font-semibold uppercase tracking-widest text-[#6B82A8]';
const menuContentBrand = 'min-w-[12rem] border border-[#D1DCF0] bg-white text-[#0F2240] shadow-md';
const menuItemBrand = 'cursor-pointer focus:bg-[#F0F4FA] focus:text-[#0F2240]';
export function UserTable({ users, isLoading, selectedUsers, onSelectUser, onSelectAll, }) {
    const { setSelectedUser } = useAdminStore();
    const { handleStatusToggle } = useUserStatusToggle();
    const { handleApprove, handleReject } = useUserVerificationToggler();
    const resetPasswordMutation = useResetPassword();
    const forceLogoutMutation = useForceLogout();
    const [newPassword, setNewPassword] = useState('');
    const forceLogout = (user) => {
        forceLogoutMutation.mutateAsync({
            id: user.id,
        });
    };
    const resetPassword = (user, pwd) => {
        resetPasswordMutation.mutateAsync({
            newPassword: pwd,
            id: user.id,
        });
    };
    const safeUsers = (users ?? []).filter((u) => u != null && u.id != null && `${u.id}`.trim().length > 0);
    if (isLoading) {
        return (_jsx("div", { className: "overflow-x-auto", children: _jsxs(Table, { children: [_jsx(TableHeader, { children: _jsxs(TableRow, { className: "border-b border-[#D1DCF0] hover:bg-transparent", children: [_jsx(TableHead, { className: cn('w-12', thClass) }), _jsx(TableHead, { className: thClass, children: "User" }), _jsx(TableHead, { className: thClass, children: "Role" }), _jsx(TableHead, { className: thClass, children: "Status" }), _jsx(TableHead, { className: thClass, children: "Verification" }), _jsx(TableHead, { className: thClass, children: "Date Joined" }), _jsx(TableHead, { className: thClass, children: "Wallet Balance" }), _jsx(TableHead, { className: cn('w-12', thClass) })] }) }), _jsx(TableBody, { children: Array.from({ length: 5 }).map((_, i) => (_jsx(TableRow, { className: "border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]", children: Array.from({ length: 8 }).map((__, j) => (_jsx(TableCell, { className: "px-6 py-4", children: _jsx("div", { className: "h-4 rounded bg-[#F0F4FA] animate-pulse" }) }, j))) }, i))) })] }) }));
    }
    return (_jsx("div", { className: "overflow-x-auto", children: _jsxs(Table, { children: [_jsx(TableHeader, { children: _jsxs(TableRow, { className: "border-b border-[#D1DCF0] hover:bg-transparent", children: [_jsx(TableHead, { className: cn('w-12 align-middle', thClass), children: _jsx(Checkbox, { className: checkboxBrand, checked: selectedUsers.length === safeUsers.length &&
                                        safeUsers.length > 0
                                        ? true
                                        : selectedUsers.length > 0 &&
                                            selectedUsers.length < safeUsers.length
                                            ? 'indeterminate'
                                            : false, onCheckedChange: onSelectAll }) }), _jsx(TableHead, { className: thClass, children: "User" }), _jsx(TableHead, { className: thClass, children: "Role" }), _jsx(TableHead, { className: thClass, children: "Status" }), _jsx(TableHead, { className: thClass, children: "Verification" }), _jsx(TableHead, { className: thClass, children: "Date Joined" }), _jsx(TableHead, { className: thClass, children: "Wallet Balance" }), _jsx(TableHead, { className: cn('w-12 text-right', thClass), children: "Actions" })] }) }), _jsx(TableBody, { children: safeUsers.map((user, rowIndex) => {
                        const u = user;
                        return (_jsxs(TableRow, { className: "cursor-pointer border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]", onClick: () => setSelectedUser(user), children: [_jsx(TableCell, { className: "px-6 py-4 align-middle", onClick: (e) => e.stopPropagation(), children: _jsx(Checkbox, { className: checkboxBrand, checked: selectedUsers.includes(user.id), onCheckedChange: () => onSelectUser(user.id) }) }), _jsx(TableCell, { className: "px-6 py-4 align-middle", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Avatar, { className: "h-10 w-10 border-0", children: _jsx(AvatarFallback, { className: cn('text-xs font-semibold', avatarPaletteClass(user)), children: initialsFromUser(user) }) }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-[#0F2240]", children: displayName(user) }), _jsx("div", { className: "text-sm text-[#6B82A8]", children: user.email ?? '' })] })] }) }), _jsx(TableCell, { className: "px-6 py-4 align-middle", children: _jsx("span", { className: "inline-flex rounded-full border border-[#D1DCF0] px-3 py-0.5 text-xs font-medium uppercase tracking-wide text-[#0F2240]", children: safeStr(user.role).toUpperCase() }) }), _jsx(TableCell, { className: "px-6 py-4 align-middle", children: _jsx(StatusCell, { status: user.status }) }), _jsx(TableCell, { className: "px-6 py-4 align-middle", children: _jsx(VerificationPlain, { verification: user.verification }) }), _jsx(TableCell, { className: "px-6 py-4 align-middle text-[#0F2240]", children: user.createdAt != null
                                        ? format(new Date(user.createdAt), 'MMM dd, yyyy')
                                        : '—' }), _jsx(TableCell, { className: "px-6 py-4 align-middle font-medium text-[#0F2240]", children: formatWallet(u) }), _jsx(TableCell, { className: "px-6 py-4 text-right align-middle", onClick: (e) => e.stopPropagation(), children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", className: "h-9 w-9 text-[#0F2240] hover:rounded-lg hover:bg-[#F0F4FA]", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", className: menuContentBrand, children: [_jsx(DropdownMenuLabel, { className: "text-[#6B82A8]", children: "Actions" }), _jsxs(DropdownMenuItem, { className: menuItemBrand, onClick: () => setSelectedUser(user), children: [_jsx(Eye, { className: "mr-2 h-4 w-4" }), "View Details"] }), _jsx(DropdownMenuSeparator, { className: "bg-[#F0F4FA]" }), safeLower(user.status) === 'pending' && (_jsxs(_Fragment, { children: [_jsxs(DropdownMenuItem, { className: menuItemBrand, children: [_jsx(UserCheck, { className: "mr-2 h-4 w-4" }), "Approve User"] }), _jsxs(DropdownMenuItem, { className: menuItemBrand, children: [_jsx(UserX, { className: "mr-2 h-4 w-4" }), "Reject User"] }), _jsx(DropdownMenuSeparator, { className: "bg-[#F0F4FA]" })] })), _jsx(DropdownMenuItem, { className: menuItemBrand, onClick: () => handleStatusToggle(user), children: safeLower(user.status) === 'active' ? (_jsxs(_Fragment, { children: [_jsx(PowerOff, { className: "mr-2 h-4 w-4" }), "Deactivate"] })) : (_jsxs(_Fragment, { children: [_jsx(Power, { className: "mr-2 h-4 w-4" }), "Activate"] })) }), _jsx(DropdownMenuSeparator, { className: "bg-[#F0F4FA]" }), _jsxs(Dialog, { children: [_jsx(DialogTrigger, { asChild: true, children: _jsxs(DropdownMenuItem, { className: menuItemBrand, onSelect: (e) => e.preventDefault(), children: [_jsx(Key, { className: "mr-2 h-4 w-4" }), "Reset Password"] }) }), _jsxs(DialogContent, { className: "border-[#D1DCF0] bg-white text-[#0F2240] sm:max-w-[425px]", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Change User Password" }), _jsx(DialogDescription, { className: "text-[#6B82A8]", children: "Enter a new password for this user." })] }), _jsxs("form", { className: "grid gap-4", children: [_jsxs("div", { className: "grid gap-3", children: [_jsx(Label, { htmlFor: "password", className: "text-[#6B82A8]", children: "New Password" }), _jsx(Input, { id: "password", name: "password", type: "password", value: newPassword, onChange: (e) => setNewPassword(e.target.value), className: "border-[#D1DCF0] bg-[#F0F4FA] text-[#0F2240]" })] }), _jsxs(DialogFooter, { children: [_jsx(DialogClose, { asChild: true, children: _jsx(Button, { variant: "outline", className: "border-[#D1DCF0] bg-white", children: "Cancel" }) }), _jsx(Button, { className: "rounded-lg bg-[#1E5FA8] hover:bg-[#163F72]", onClick: (e) => {
                                                                                            e.preventDefault();
                                                                                            resetPassword(user, newPassword);
                                                                                            forceLogout(user);
                                                                                        }, type: "submit", children: "Save changes" })] })] })] })] }), (safeLower(user.verification) === 'rejected' ||
                                                        safeLower(user.verification) === 'pending') && (_jsxs(DropdownMenuItem, { className: menuItemBrand, onClick: () => handleApprove(user), children: [_jsx(CheckCircle, { className: "mr-2 h-4 w-4" }), "Approve Verification"] })), (safeLower(user.verification) === 'approved' ||
                                                        safeLower(user.verification) === 'pending') && (_jsxs(DropdownMenuItem, { className: menuItemBrand, onClick: () => handleReject(user), children: [_jsx(XCircle, { className: "mr-2 h-4 w-4" }), "Reject Verification"] })), _jsxs(DropdownMenuItem, { className: menuItemBrand, onClick: () => {
                                                            forceLogout(user);
                                                        }, children: [_jsx(LogOut, { className: "mr-2 h-4 w-4" }), "Force Logout"] })] })] }) })] }, user?.id ?? `user-row-${rowIndex}`));
                    }) })] }) }));
}
