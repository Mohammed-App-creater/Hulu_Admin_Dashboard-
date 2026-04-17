import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { BarChart3, ChevronLeft, ChevronRight, Settings, TrendingUp, Wallet, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TransactionFilters } from '../components/Transaction/TransactionFilters';
import { TransactionTable } from '../components/Transaction/TransactionTable';
import { WalletBalanceAdjustment } from '../components/modal/WalletBalanceAdjustment';
import { useCreateWallet, useWalletAnalytics, useWallets, } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import UserSelectDialog from '@/components/modal/UserSelectDialog';
export function WalletOverview() {
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedTransactions, setSelectedTransactions] = useState([]);
    const [showBalanceAdjustment, setShowBalanceAdjustment] = useState(false);
    const { transactionFilters, setTransactionFilters } = useAdminStore();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState('');
    const [filtersExpanded, setFiltersExpanded] = useState(false);
    const { data: walletsData, isLoading: transactionsLoading, error: transactionsError, } = useWallets();
    const transactions = useMemo(() => Array.isArray(walletsData)
        ? walletsData
        : walletsData?.items ??
            walletsData?.data ??
            walletsData?.transactions ??
            [], [walletsData]);
    const { data: analyticsData, isLoading: analyticsLoading } = useWalletAnalytics();
    const walletStats = analyticsData;
    const { mutate: createWalletHook } = useCreateWallet();
    const allTransactions = useMemo(() => transactions.flatMap((wallet) => {
        const walletTransactions = Array.isArray(wallet.transactions)
            ? wallet.transactions
            : wallet.transactions
                ? [wallet.transactions]
                : [];
        return walletTransactions.map((transaction) => ({
            ...transaction,
            user: wallet.user,
        }));
    }), [transactions]);
    const totalVolume = useMemo(() => allTransactions.reduce((sum, transaction) => sum + Math.abs(Number(transaction.amount ?? 0)), 0), [allTransactions]);
    const volumeDisplay = totalVolume >= 1000000
        ? `$${(totalVolume / 1000000).toFixed(1)}M`
        : `$${totalVolume.toLocaleString()}`;
    const averageTransaction = useMemo(() => (allTransactions.length > 0 ? totalVolume / allTransactions.length : 0), [allTransactions.length, totalVolume]);
    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(allTransactions.length / pageSize));
    const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
    const paginatedTransactions = useMemo(() => allTransactions.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize), [allTransactions, safeCurrentPage]);
    const handleFiltersChange = (filters) => {
        setTransactionFilters(filters);
        setCurrentPage(1);
    };
    const handleClearFilters = () => {
        setTransactionFilters({});
        setCurrentPage(1);
    };
    const handleSelectTransaction = (transactionId) => {
        setSelectedTransactions((prev) => prev.includes(transactionId)
            ? prev.filter((id) => id !== transactionId)
            : [...prev, transactionId]);
    };
    // Pagination logic
    const visiblePages = 5;
    let startPage = Math.max(safeCurrentPage - Math.floor(visiblePages / 2), 1);
    const endPage = Math.min(startPage + visiblePages - 1, totalPages);
    if (endPage - startPage + 1 < visiblePages) {
        startPage = Math.max(endPage - visiblePages + 1, 1);
    }
    const startIndex = allTransactions.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
    const endIndex = Math.min(safeCurrentPage * pageSize, allTransactions.length);
    const createWallet = () => {
        createWalletHook(selectedUser);
        setDialogOpen(false);
    };
    if (transactionsError) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-[#0F2240]", children: "Wallet Overview" }), _jsx("p", { className: "text-[#6B82A8]", children: "Monitor wallet balances, transactions, and financial activities." })] }), _jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-8 text-center", children: [_jsx("h3", { className: "text-lg font-semibold text-[#C0392B]", children: "Error Loading Wallet Data" }), _jsx("p", { className: "mt-2 text-[#6B82A8]", children: "There was an error loading the wallet data. Please try again later." })] })] }));
    }
    return (_jsxs("div", { className: "space-y-6 overflow-x-hidden", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 md:flex-row md:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-[#0F2240]", children: "Wallet Overview" }), _jsx("p", { className: "text-[#6B82A8]", children: "Monitor wallet balances, transactions, and financial activities." })] }), _jsxs("div", { className: "flex gap-2", children: [_jsxs(Button, { variant: "outline", onClick: () => setDialogOpen(true), className: "rounded-lg border border-[#D1DCF0] text-[#0F2240] hover:bg-[#F0F4FA]", children: [_jsx(Settings, { className: "mr-2 h-4 w-4" }), "Add Wallet"] }), _jsxs(Button, { onClick: () => setShowBalanceAdjustment(true), className: "rounded-lg bg-[#1E5FA8] text-white hover:bg-[#184f8c]", children: [_jsx(Settings, { className: "mr-2 h-4 w-4" }), "Adjust Balance"] })] })] }), _jsxs("section", { className: "grid gap-4 md:grid-cols-2 xl:grid-cols-3", children: [_jsx(StatCard, { label: "Total Wallet Balance", value: analyticsLoading
                            ? '---'
                            : `$${Number(walletStats?.totalBalance ?? 0).toLocaleString()}`, subtitle: "Across all user wallets", icon: _jsx(Wallet, { className: "h-4 w-4 text-[#1E5FA8]" }) }), _jsx(StatCard, { label: "Transaction Volume", value: analyticsLoading ? '---' : volumeDisplay, subtitle: "Total transaction volume", icon: _jsx(TrendingUp, { className: "h-4 w-4 text-[#1E5FA8]" }) }), _jsx(StatCard, { label: "Average Transaction", value: analyticsLoading ? '---' : `$${averageTransaction.toFixed(2)}`, subtitle: "Average per transaction", icon: _jsx(BarChart3, { className: "h-4 w-4 text-[#1E5FA8]" }) })] }), _jsx(TransactionFilters, { filters: transactionFilters, onFiltersChange: handleFiltersChange, onClearFilters: handleClearFilters, variant: "compact", isExpanded: filtersExpanded, onToggleExpand: () => setFiltersExpanded((prev) => !prev) }), _jsxs("section", { className: "space-y-3", children: [_jsxs("div", { children: [_jsxs("h2", { className: "text-xl font-semibold text-[#0F2240]", children: ["Transactions (", allTransactions.length, ")"] }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "All platform transactions" })] }), _jsxs("div", { className: "overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white", children: [_jsx(TransactionTable, { transactions: paginatedTransactions, isLoading: transactionsLoading, selectedTransactions: selectedTransactions, onSelectTransaction: handleSelectTransaction }), _jsxs("div", { className: "flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("p", { className: "text-sm text-[#6B82A8]", children: ["Showing ", startIndex, " to ", endIndex, " of ", allTransactions.length, ' ', "transactions"] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: () => setCurrentPage(Math.max(1, safeCurrentPage - 1)), className: "flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === 1, "aria-label": "Previous page", children: _jsx(ChevronLeft, { className: "h-4 w-4" }) }), Array.from({ length: endPage - startPage + 1 }, (_, index) => {
                                                const page = startPage + index;
                                                return (_jsx("button", { type: "button", onClick: () => setCurrentPage(page), className: page === safeCurrentPage
                                                        ? 'h-9 w-9 rounded-lg bg-[#1E5FA8] text-sm text-white'
                                                        : 'h-9 w-9 rounded-lg text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]', children: page }, page));
                                            }), _jsx("button", { type: "button", onClick: () => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1)), className: "flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50", disabled: safeCurrentPage === totalPages, "aria-label": "Next page", children: _jsx(ChevronRight, { className: "h-4 w-4" }) })] })] })] })] }), _jsx(WalletBalanceAdjustment, { open: showBalanceAdjustment, onClose: () => setShowBalanceAdjustment(false) }), _jsx(UserSelectDialog, { open: dialogOpen, onOpenChange: setDialogOpen, onSelect: setSelectedUser, currentPage: currentPage, onSubmit: () => createWallet() })] }));
}
function StatCard({ label, value, subtitle, icon, }) {
    return (_jsxs("div", { className: "rounded-[12px] border border-[#D1DCF0] bg-white p-5", children: [_jsxs("div", { className: "mb-4 flex items-start justify-between", children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-widest text-[#6B82A8]", children: label }), _jsx("div", { className: "rounded-full bg-[#E8F0FB] p-2.5", children: icon })] }), _jsx("p", { className: "text-3xl font-bold text-[#0F2240]", children: value }), _jsx("p", { className: "mt-1 text-xs text-[#6B82A8]", children: subtitle })] }));
}
