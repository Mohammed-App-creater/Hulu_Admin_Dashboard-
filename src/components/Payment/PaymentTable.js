import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { format } from 'date-fns';
import { MoreHorizontal, UserCheck, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { useApprovePayment, useRejectPayment } from '@/hooks/useApi';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
export default function PaymentTable({ payments, rowStartIndex = 0 }) {
    const safePayments = Array.isArray(payments) ? payments : [];
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState({ reason: '' });
    const [openRejectModal, setOpenRejectModal] = useState(false);
    const [selectedPaymentId, setSelectedPaymentId] = useState('');
    const { mutateAsync: approvePayment } = useApprovePayment();
    const { mutateAsync: rejectPayment } = useRejectPayment();
    const handleReject = () => {
        rejectPayment({ id: selectedPaymentId, rejectionReason });
        setOpenRejectModal(false);
    };
    return (_jsxs("div", { className: "overflow-x-auto", children: [_jsxs("table", { className: "w-full border-collapse", children: [_jsx("thead", { children: _jsx("tr", { className: "border-b border-[#D1DCF0] bg-[#F7F9FC]", children: [
                                'RECEIPT',
                                'ACCOUNT',
                                'PLAN',
                                'AMOUNT',
                                'ROLE',
                                'REFERENCE',
                                'SCREENSHOT',
                                'ACTION',
                            ].map((header) => (_jsx("th", { className: "px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: header }, header))) }) }), _jsx("tbody", { children: safePayments.length > 0 ? (safePayments.map((payment, index) => {
                            const role = String(payment.user?.role || '').toUpperCase();
                            const roleTone = role === 'WORKER'
                                ? 'bg-[#FEF9E7] text-[#B7770D]'
                                : 'bg-[#E8F0FB] text-[#1E5FA8]';
                            const receiptNo = getReceiptNo(payment.id, rowStartIndex + index);
                            const createdAt = formatDate(payment.createdAt);
                            const accountName = payment.bank?.accountName || '—';
                            const accountNo = maskAccount(payment.bank?.accountNo || '');
                            const reference = payment.referenceNo || '—';
                            return (_jsxs("tr", { className: "border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]", children: [_jsxs("td", { className: "px-6 py-4", children: [_jsx("p", { className: "font-mono text-sm font-semibold text-[#1E5FA8]", children: receiptNo }), _jsx("p", { className: "mt-0.5 text-xs text-[#6B82A8]", children: createdAt })] }), _jsxs("td", { className: "px-6 py-4", children: [_jsx("p", { className: "font-semibold text-[#0F2240]", children: accountName }), _jsx("p", { className: "mt-0.5 font-mono text-xs text-[#6B82A8]", children: accountNo })] }), _jsx("td", { className: "px-6 py-4", children: _jsx("span", { className: "rounded-full bg-[#E8F0FB] px-2.5 py-1 text-xs text-[#1E5FA8]", children: payment.plan?.name || '—' }) }), _jsxs("td", { className: "px-6 py-4 text-base font-bold text-[#1A7F3C]", children: ["$", Number(payment.amount || 0).toLocaleString()] }), _jsx("td", { className: "px-6 py-4", children: _jsx("span", { className: `rounded-full px-2.5 py-1 text-xs font-semibold ${roleTone}`, children: role === 'WORKER' ? 'Worker' : 'Company' }) }), _jsx("td", { className: "px-6 py-4 font-mono text-sm text-[#6B82A8]", children: reference }), _jsx("td", { className: "px-6 py-4", children: payment.screenshot ? (_jsx("button", { type: "button", className: "text-sm text-[#1E5FA8] underline-offset-2 hover:underline", onClick: () => {
                                                setSelectedPayment(payment);
                                                setModalOpen(true);
                                            }, children: "View" })) : (_jsx("span", { className: "text-sm text-[#6B82A8]", children: "\u2014" })) }), _jsx("td", { className: "px-6 py-4", children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", className: "text-[#6B82A8] hover:bg-[#F0F4FA] hover:text-[#1E5FA8]", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", children: [_jsx(DropdownMenuLabel, { children: "Actions" }), _jsxs(DropdownMenuItem, { onClick: () => approvePayment({ id: payment.id }), children: [_jsx(UserCheck, { className: "mr-2 h-4 w-4" }), "Approve User"] }), _jsxs(DropdownMenuItem, { onClick: () => {
                                                                setSelectedPaymentId(payment.id);
                                                                setOpenRejectModal(true);
                                                            }, children: [_jsx(UserX, { className: "mr-2 h-4 w-4" }), "Reject User"] }), _jsx(DropdownMenuSeparator, {})] })] }) })] }, payment.id || `${receiptNo}-${index}`));
                        })) : (_jsx("tr", { children: _jsx("td", { colSpan: 8, className: "px-6 py-8 text-center text-[#6B82A8]", children: "No payment receipts found." }) })) })] }), _jsx(Dialog, { open: openRejectModal, onOpenChange: () => setOpenRejectModal(false), children: _jsxs(DialogContent, { className: "sm:max-w-md", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Reject Item" }), _jsx(DialogDescription, { children: "Please provide a reason for rejecting this item." })] }), _jsx("div", { className: "grid gap-4 py-4", children: _jsxs("div", { className: "grid gap-1", children: [_jsx(Label, { htmlFor: "reason", children: "Reason" }), _jsx(Input, { id: "reason", name: "reason", placeholder: "Enter reject reason", value: rejectionReason.reason, onChange: (event) => setRejectionReason((prev) => ({
                                            ...prev,
                                            reason: event.target.value,
                                        })) })] }) }), _jsxs(DialogFooter, { children: [_jsx(Button, { variant: "outline", onClick: () => setOpenRejectModal(false), children: "Cancel" }), _jsx(Button, { onClick: handleReject, children: "Submit" })] })] }) }), _jsx(Dialog, { open: modalOpen, onOpenChange: () => setModalOpen(false), children: _jsx(DialogContent, { className: "p-4 sm:max-w-md", children: selectedPayment?.screenshot && (_jsx("img", { src: selectedPayment.screenshot, alt: "Payment Screenshot", className: "mt-2 w-full max-h-[400px] rounded-md object-contain" })) }) })] }));
}
function getReceiptNo(id, index) {
    const seed = id || String(index);
    const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const code = String((hash * 131) % 100000).padStart(5, '0');
    return `#RCP-${code}`;
}
function formatDate(value) {
    if (!value)
        return '—';
    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime()))
        return '—';
    return format(parsedDate, 'MMM dd, yyyy');
}
function maskAccount(value) {
    const digits = value.replace(/\D/g, '');
    if (!digits)
        return '•••• ••••';
    const last4 = digits.slice(-4).padStart(4, '•');
    return `•••• ${last4}`;
}
