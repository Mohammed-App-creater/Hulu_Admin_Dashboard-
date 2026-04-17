import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { format } from 'date-fns';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useAdminStore } from '../../stores/adminStore';
export function TransactionTable({ transactions, isLoading, selectedTransactions, onSelectTransaction, }) {
    const { setSelectedTransaction } = useAdminStore();
    return (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full border-collapse", children: [_jsx("thead", { children: _jsx("tr", { className: "border-b border-[#D1DCF0] bg-[#F7F9FC]", children: ['TRANSACTION', 'USER', 'TYPE', 'AMOUNT', 'DATE'].map((header) => (_jsx("th", { className: "px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: header }, header))) }) }), _jsx("tbody", { children: isLoading ? (Array.from({ length: 5 }).map((_, index) => (_jsxs("tr", { className: "border-b border-[#F0F4FA]", children: [_jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "h-10 w-44 animate-pulse rounded bg-[#F0F4FA]" }) }), _jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "h-8 w-40 animate-pulse rounded bg-[#F0F4FA]" }) }), _jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "h-6 w-24 animate-pulse rounded-full bg-[#F0F4FA]" }) }), _jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "h-6 w-24 animate-pulse rounded bg-[#F0F4FA]" }) }), _jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "h-6 w-40 animate-pulse rounded bg-[#F0F4FA]" }) })] }, index)))) : transactions.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 5, className: "px-6 py-10 text-center text-sm text-[#6B82A8]", children: "No transactions found." }) })) : (transactions.map((transaction) => {
                        const isPositive = isPositiveTransactionType(transaction.type);
                        const userName = getUserName(transaction);
                        const userInitials = getInitials(userName);
                        const isSelected = selectedTransactions.includes(transaction.id);
                        return (_jsxs("tr", { className: `cursor-pointer border-b border-[#F0F4FA] hover:bg-[#F7F9FC] ${isSelected ? 'bg-[#F7F9FC]' : 'bg-white'}`, onClick: () => {
                                setSelectedTransaction(transaction);
                                onSelectTransaction(transaction.id);
                            }, children: [_jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: `rounded-full p-1.5 ${isPositive
                                                    ? 'bg-[#E6F4EA] text-[#1A7F3C]'
                                                    : 'bg-[#FEE8E8] text-[#C0392B]'}`, children: isPositive ? (_jsx(ArrowDownLeft, { className: "h-4 w-4" })) : (_jsx(ArrowUpRight, { className: "h-4 w-4" })) }), _jsxs("div", { children: [_jsxs("p", { className: "font-mono text-sm font-semibold text-[#0F2240]", children: ["#", (transaction.id || '').slice(0, 8)] }), _jsxs("p", { className: "text-xs text-[#6B82A8]", children: [(transaction.walletId || '').slice(0, 16), "..."] })] })] }) }), _jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white", style: { backgroundColor: getAvatarColor(userName) }, children: userInitials }), _jsx("p", { className: "font-medium text-[#0F2240]", children: userName })] }) }), _jsx("td", { className: "px-6 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-semibold ${isPositive
                                            ? 'bg-[#E6F4EA] text-[#1A7F3C]'
                                            : 'bg-[#FEE8E8] text-[#C0392B]'}`, children: isPositive ? 'Deposit' : 'Withdrawal' }) }), _jsx("td", { className: "px-6 py-4", children: _jsxs("span", { className: `text-sm font-bold ${isPositive ? 'text-[#1A7F3C]' : 'text-[#C0392B]'}`, children: [isPositive ? '+' : '-', formatCurrency(Math.abs(Number(transaction.amount ?? 0)))] }) }), _jsx("td", { className: "px-6 py-4 text-sm text-[#6B82A8]", children: formatTransactionDate(transaction.createdAt) })] }, transaction.id));
                    })) })] }) }));
}
function isPositiveTransactionType(type) {
    const normalizedType = String(type || '').toUpperCase();
    return (normalizedType === 'DEPOSIT' ||
        normalizedType === 'REFUND' ||
        normalizedType === 'REFERRAL_BONUS');
}
function getUserName(transaction) {
    const user = transaction.user;
    return user.fullName || user.name || user.full_name || user.email || 'Unknown User';
}
function getInitials(name) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('');
}
function getAvatarColor(value) {
    const palette = [
        '#1E5FA8',
        '#3A75BA',
        '#5C8FCC',
        '#2C4A74',
        '#4D6A91',
        '#5D7DA8',
    ];
    const hash = value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return palette[hash % palette.length];
}
function formatCurrency(amount) {
    return `$${amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}
function formatTransactionDate(value) {
    if (!value)
        return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime()))
        return '—';
    return format(date, 'MMM dd, yyyy HH:mm');
}
