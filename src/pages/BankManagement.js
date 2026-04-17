import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle, DollarSign, Edit, Landmark, MoreHorizontal, Plus, Trash, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import BankModal from '../components/modal/BankModal';
import { useBanks, useCreateBank, useDeleteBank, useUpdateBank } from '@/hooks/useApi';
export function BankManagement() {
    const [selectedBank, setSelectedBank] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const { data: banksData } = useBanks();
    const { mutateAsync: createBank } = useCreateBank();
    const { mutateAsync: updateBank } = useUpdateBank();
    const { mutateAsync: deleteBank } = useDeleteBank();
    const banks = useMemo(() => Array.isArray(banksData)
        ? banksData
        : banksData?.data?.items ??
            banksData?.items ??
            banksData?.data ??
            banksData?.banks ??
            [], [banksData]);
    const activeAccounts = banks.filter((bank) => String(bank.status || '').toUpperCase() === 'ACTIVE').length;
    const totalBalance = banks.reduce((sum, bank) => {
        const dynamicBank = bank;
        const balanceCandidate = dynamicBank.balance ??
            dynamicBank.availableBalance ??
            dynamicBank.currentBalance ??
            dynamicBank.totalBalance;
        const numericBalance = toNumber(balanceCandidate);
        return numericBalance === null ? sum : sum + numericBalance;
    }, 0);
    const hasBalanceData = banks.some((bank) => {
        const dynamicBank = bank;
        return (toNumber(dynamicBank.balance) !== null ||
            toNumber(dynamicBank.availableBalance) !== null ||
            toNumber(dynamicBank.currentBalance) !== null ||
            toNumber(dynamicBank.totalBalance) !== null);
    });
    const handleAddBank = () => {
        setSelectedBank(null);
        setModalOpen(true);
    };
    const handleEditBank = (bank) => {
        setSelectedBank(bank);
        setModalOpen(true);
    };
    const handleDeleteBank = (bank) => {
        deleteBank(bank.id);
    };
    const handleBankSubmit = (data, id) => {
        // BankModal calls onSubmit twice in edit mode, once with id and once without.
        // Ignore the id-less callback while editing to avoid duplicate create.
        if (selectedBank && !id) {
            return;
        }
        if (id) {
            updateBank({ data, id });
            return;
        }
        createBank(data);
    };
    return (_jsxs("div", { className: "space-y-6 overflow-x-hidden", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 md:flex-row md:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-[#0F2240]", children: "Bank Accounts" }), _jsx("p", { className: "mt-1 text-[#6B82A8]", children: "Manage connected bank accounts for payment processing." })] }), _jsxs(Button, { onClick: handleAddBank, className: "h-auto self-start rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-white hover:bg-[#184f8c] md:self-auto", children: [_jsx(Plus, { className: "mr-1 h-4 w-4" }), "Add Bank"] })] }), _jsxs("section", { className: "grid gap-4 md:grid-cols-3", children: [_jsx(StatCard, { label: "Total Accounts", value: String(banks.length), icon: _jsx(Landmark, { className: "h-4 w-4 text-[#1E5FA8]" }) }), _jsx(StatCard, { label: "Active Accounts", value: String(activeAccounts), icon: _jsx(CheckCircle, { className: "h-4 w-4 text-[#16A34A]" }) }), _jsx(StatCard, { label: "Total Balance", value: hasBalanceData ? `$${totalBalance.toLocaleString()}` : 'N/A', icon: _jsx(DollarSign, { className: "h-4 w-4 text-[#1E5FA8]" }) })] }), _jsxs("section", { className: "mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3", children: [banks.length === 0 && (_jsxs("div", { className: "col-span-1 py-20 text-center md:col-span-2 lg:col-span-3", children: [_jsx(Landmark, { className: "mx-auto mb-4 text-[#D1DCF0]", size: 48 }), _jsx("p", { className: "font-semibold text-[#0F2240]", children: "No bank accounts yet" }), _jsx("p", { className: "mt-1 text-sm text-[#6B82A8]", children: "Add your first bank account to get started" })] })), banks.map((bank) => {
                        const name = getBankName(bank);
                        const accountName = getAccountName(bank);
                        const accountNo = getAccountNumber(bank);
                        const createdAt = getCreatedDate(bank);
                        const status = getBankStatus(bank);
                        const statusTone = getStatusTone(status);
                        return (_jsxs("article", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-5 transition-shadow hover:shadow-md", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsx("div", { className: "rounded-xl bg-[#E8F0FB] p-3 text-[#1E5FA8]", children: _jsx(Landmark, { className: "h-5 w-5" }) }), _jsx("span", { className: `rounded-full px-2.5 py-1 text-xs font-semibold uppercase ${statusTone}`, children: status })] }), _jsxs("div", { className: "mt-4", children: [_jsx("h3", { className: "text-lg font-bold text-[#0F2240]", children: name }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: accountName })] }), _jsx("div", { className: "my-3 border-t border-[#F0F4FA]" }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("p", { className: "text-sm font-mono text-[#0F2240]", children: ["Account No: ", maskAccount(accountNo)] }), _jsxs("p", { className: "text-xs text-[#6B82A8]", children: ["Created: ", createdAt] })] }), _jsxs("div", { className: "mt-4 flex items-center justify-between", children: [_jsx("button", { type: "button", onClick: () => handleEditBank(bank), className: "rounded-lg border border-[#D1DCF0] px-3 py-1.5 text-sm text-[#0F2240] transition-colors hover:bg-[#F0F4FA]", children: "Edit" }), _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", className: "text-[#6B82A8]", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", children: [_jsx(DropdownMenuLabel, { children: "Actions" }), _jsxs(DropdownMenuItem, { onClick: () => handleEditBank(bank), children: [_jsx(Edit, { className: "mr-2 h-4 w-4" }), "Edit"] }), _jsx(DropdownMenuSeparator, {}), _jsxs(DropdownMenuItem, { onClick: () => handleDeleteBank(bank), className: "text-destructive", children: [_jsx(Trash, { className: "mr-2 h-4 w-4" }), "Delete"] })] })] })] })] }, bank.id));
                    })] }), modalOpen && (_jsx(BankModal, { visible: modalOpen, onClose: () => setModalOpen(false), onSubmit: handleBankSubmit, initialData: selectedBank || undefined }))] }));
}
function StatCard({ label, value, icon, }) {
    return (_jsxs("div", { className: "flex items-center gap-3 rounded-[12px] border border-[#D1DCF0] bg-white p-4", children: [_jsx("div", { className: "rounded-full bg-[#E8F0FB] p-2.5", children: icon }), _jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase tracking-widest text-[#6B82A8]", children: label }), _jsx("p", { className: "text-lg font-semibold text-[#0F2240]", children: value })] })] }));
}
function toNumber(value) {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === 'string') {
        const parsed = Number(value.replace(/,/g, ''));
        return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
}
function getBankName(bank) {
    const dynamicBank = bank;
    const candidate = (typeof dynamicBank.name === 'string' ? dynamicBank.name : null) ??
        (typeof dynamicBank.bankName === 'string' ? dynamicBank.bankName : null);
    return candidate?.trim() || 'Unknown Bank';
}
function getAccountName(bank) {
    const dynamicBank = bank;
    const candidate = (typeof dynamicBank.accountName === 'string' ? dynamicBank.accountName : null) ??
        (typeof dynamicBank.account_name === 'string'
            ? dynamicBank.account_name
            : null);
    return candidate?.trim() || '';
}
function getAccountNumber(bank) {
    const dynamicBank = bank;
    const candidate = (typeof dynamicBank.accountNo === 'string' ? dynamicBank.accountNo : null) ??
        (typeof dynamicBank.accountNumber === 'string'
            ? dynamicBank.accountNumber
            : null) ??
        (typeof dynamicBank.account_number === 'string'
            ? dynamicBank.account_number
            : null);
    return candidate?.replace(/\s+/g, '') || '';
}
function maskAccount(accountNo) {
    if (!accountNo) {
        return '•••• •••• •••• ••••';
    }
    const last4 = accountNo.slice(-4).padStart(4, '•');
    return `••••  ••••  ••••  ${last4}`;
}
function getCreatedDate(bank) {
    const dynamicBank = bank;
    const candidate = (typeof dynamicBank.createdAt === 'string' ? dynamicBank.createdAt : null) ??
        (typeof dynamicBank.created_at === 'string'
            ? dynamicBank.created_at
            : null);
    if (!candidate) {
        return '—';
    }
    const parsedDate = new Date(candidate);
    if (Number.isNaN(parsedDate.getTime())) {
        return '—';
    }
    return format(parsedDate, 'MMM dd, yyyy');
}
function getBankStatus(bank) {
    const dynamicBank = bank;
    const candidate = (typeof dynamicBank.status === 'string' ? dynamicBank.status : null) ??
        'INACTIVE';
    return candidate.trim().toUpperCase();
}
function getStatusTone(status) {
    if (status === 'ACTIVE') {
        return 'bg-[#E6F4EA] text-[#1A7F3C]';
    }
    if (status === 'PENDING') {
        return 'bg-[#FEF9E7] text-[#B7770D]';
    }
    return 'bg-[#F0F0F0] text-[#6B82A8]';
}
