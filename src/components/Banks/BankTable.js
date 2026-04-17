import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { Edit, Landmark, MoreHorizontal, Trash } from 'lucide-react';
import BankModal from '../modal/BankModal';
import { useDeleteBank, useUpdateBank } from '@/hooks/useApi';
export default function BankTable({ banks }) {
    const safeBanks = Array.isArray(banks) ? banks : [];
    const [selectedBank, setSelectedBank] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const { mutateAsync: editBank } = useUpdateBank();
    const { mutateAsync: deleteBank } = useDeleteBank();
    const handleEdit = (data, id) => {
        // BankModal triggers a second callback without id in edit mode.
        if (selectedBank && !id) {
            return;
        }
        if (id) {
            editBank({ data, id });
        }
    };
    return (_jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3", children: [safeBanks.length === 0 && (_jsxs("div", { className: "col-span-1 py-20 text-center md:col-span-2 lg:col-span-3", children: [_jsx(Landmark, { className: "mx-auto mb-4 text-[#D1DCF0]", size: 48 }), _jsx("p", { className: "font-semibold text-[#0F2240]", children: "No bank accounts yet" }), _jsx("p", { className: "mt-1 text-sm text-[#6B82A8]", children: "Add your first bank account to get started" })] })), safeBanks.map((bank) => {
                const status = getBankStatus(bank);
                const statusTone = getStatusTone(status);
                return (_jsxs("article", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-5 transition-shadow hover:shadow-md", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsx("div", { className: "rounded-xl bg-[#E8F0FB] p-3 text-[#1E5FA8]", children: _jsx(Landmark, { className: "h-5 w-5" }) }), _jsx("span", { className: `rounded-full px-2.5 py-1 text-xs font-semibold uppercase ${statusTone}`, children: status })] }), _jsxs("div", { className: "mt-4", children: [_jsx("h3", { className: "text-lg font-bold text-[#0F2240]", children: getBankName(bank) }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: getAccountName(bank) })] }), _jsx("div", { className: "my-3 border-t border-[#F0F4FA]" }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("p", { className: "text-sm font-mono text-[#0F2240]", children: ["Account No: ", maskAccount(getAccountNumber(bank))] }), _jsxs("p", { className: "text-xs text-[#6B82A8]", children: ["Created: ", formatDate(bank.createdAt)] })] }), _jsxs("div", { className: "mt-4 flex items-center justify-between", children: [_jsx("button", { type: "button", onClick: () => {
                                        setSelectedBank(bank);
                                        setModalOpen(true);
                                    }, className: "rounded-lg border border-[#D1DCF0] px-3 py-1.5 text-sm text-[#0F2240] transition-colors hover:bg-[#F0F4FA]", children: "Edit" }), _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", className: "text-[#6B82A8]", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", children: [_jsx(DropdownMenuLabel, { children: "Actions" }), _jsxs(DropdownMenuItem, { onClick: () => {
                                                        setSelectedBank(bank);
                                                        setModalOpen(true);
                                                    }, children: [_jsx(Edit, { className: "mr-2 h-4 w-4" }), "Edit"] }), _jsx(DropdownMenuSeparator, {}), _jsxs(DropdownMenuItem, { onClick: () => deleteBank(bank.id), className: "text-destructive", children: [_jsx(Trash, { className: "mr-2 h-4 w-4" }), "Delete"] })] })] })] })] }, bank.id));
            }), modalOpen && (_jsx(BankModal, { visible: modalOpen, onClose: () => setModalOpen(false), initialData: selectedBank, onSubmit: handleEdit }))] }));
}
function formatDate(value) {
    if (!value)
        return '—';
    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime()))
        return '—';
    return format(parsedDate, 'MMM dd, yyyy');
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
    if (!accountNo)
        return '•••• •••• •••• ••••';
    const last4 = accountNo.slice(-4).padStart(4, '•');
    return `••••  ••••  ••••  ${last4}`;
}
function getBankStatus(bank) {
    const status = String(bank.status || 'INACTIVE').toUpperCase();
    return status;
}
function getStatusTone(status) {
    if (status === 'ACTIVE')
        return 'bg-[#E6F4EA] text-[#1A7F3C]';
    if (status === 'PENDING')
        return 'bg-[#FEF9E7] text-[#B7770D]';
    return 'bg-[#F0F0F0] text-[#6B82A8]';
}
