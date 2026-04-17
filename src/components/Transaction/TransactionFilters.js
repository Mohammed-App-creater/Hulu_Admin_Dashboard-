import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { format } from 'date-fns';
import { CalendarIcon, ChevronDown, Search, SlidersHorizontal, X, } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger, } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
export function TransactionFilters({ filters, onFiltersChange, onClearFilters, variant = 'default', isExpanded, onToggleExpand, }) {
    const [dateFrom, setDateFrom] = useState();
    const [dateTo, setDateTo] = useState();
    const expanded = isExpanded ?? false;
    useEffect(() => {
        const start = filters.dateRange?.start
            ? new Date(filters.dateRange.start)
            : undefined;
        const end = filters.dateRange?.end ? new Date(filters.dateRange.end) : undefined;
        setDateFrom(start && !Number.isNaN(start.getTime()) ? start : undefined);
        setDateTo(end && !Number.isNaN(end.getTime()) ? end : undefined);
    }, [filters.dateRange?.start, filters.dateRange?.end]);
    const handleSearchChange = (value) => {
        onFiltersChange({ ...filters, search: value || undefined });
    };
    const handleTypeChange = (value) => {
        if (value === 'all') {
            onFiltersChange({ ...filters, type: undefined });
            return;
        }
        onFiltersChange({ ...filters, type: [value] });
    };
    const handleStatusChange = (value) => {
        if (value === 'all') {
            onFiltersChange({ ...filters, status: undefined });
            return;
        }
        onFiltersChange({ ...filters, status: [value] });
    };
    const handleAmountRangeChange = (min, max) => {
        const minAmount = Number.parseFloat(min) || undefined;
        const maxAmount = Number.parseFloat(max) || undefined;
        if (minAmount || maxAmount) {
            onFiltersChange({
                ...filters,
                amountRange: {
                    min: minAmount || 0,
                    max: maxAmount || 999999,
                },
            });
            return;
        }
        onFiltersChange({ ...filters, amountRange: undefined });
    };
    const handleDateRangeChange = () => {
        if (!dateFrom || !dateTo)
            return;
        onFiltersChange({
            ...filters,
            dateRange: {
                start: dateFrom.toISOString(),
                end: dateTo.toISOString(),
            },
        });
    };
    const minAmountValue = filters.amountRange?.min?.toString() || '';
    const maxAmountValue = filters.amountRange?.max?.toString() || '';
    const activeFiltersCount = Object.values(filters).filter(Boolean).length;
    const compactActiveCount = useMemo(() => [
        filters.type?.[0],
        filters.status?.[0],
        minAmountValue,
        maxAmountValue,
        filters.dateRange?.start && filters.dateRange?.end
            ? `${filters.dateRange.start}:${filters.dateRange.end}`
            : undefined,
    ].filter(Boolean).length, [filters.type, filters.status, minAmountValue, maxAmountValue, filters.dateRange]);
    const clearAll = () => {
        onClearFilters();
        setDateFrom(undefined);
        setDateTo(undefined);
    };
    const searchQuery = filters.search || '';
    const activeCount = compactActiveCount;
    const compactTypeSelectValue = (() => {
        const key = filters.type?.[0];
        if (!key)
            return '';
        if (key === 'deposit')
            return 'DEPOSIT';
        if (key === 'withdrawal')
            return 'WITHDRAWAL';
        return '';
    })();
    const compactStatusSelectValue = (() => {
        const key = filters.status?.[0];
        if (!key)
            return '';
        return String(key).toUpperCase();
    })();
    if (variant === 'compact') {
        return (_jsxs("div", { className: "w-full overflow-visible rounded-[12px] border border-[#D1DCF0] bg-white px-4 py-3", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { className: "flex min-w-0 flex-1 items-center gap-3", children: [_jsxs("div", { className: "relative shrink-0", children: [_jsx(Search, { size: 14, className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B82A8]" }), _jsx("input", { type: "search", placeholder: "Search transactions...", value: searchQuery, onChange: (event) => handleSearchChange(event.target.value), className: "w-56 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] py-2 pl-8 pr-3 text-sm text-[#0F2240] placeholder:text-[#6B82A8]" })] }), activeCount > 0 && (_jsxs("span", { className: "shrink-0 rounded-full bg-[#E8F0FB] px-2.5 py-1 text-xs font-medium text-[#1E5FA8]", children: [activeCount, " filter", activeCount > 1 ? 's' : '', " active"] }))] }), _jsxs("button", { type: "button", onClick: () => onToggleExpand?.(), className: "relative flex shrink-0 items-center gap-2 rounded-lg border border-[#D1DCF0] bg-white px-4 py-2 text-sm text-[#0F2240] hover:bg-[#F0F4FA]", children: [activeCount > 0 && (_jsx("span", { className: "absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#1E5FA8]" })), _jsx(SlidersHorizontal, { size: 14 }), "Filters", _jsx(ChevronDown, { size: 14, className: `transition-transform duration-200 ${expanded ? 'rotate-180' : ''}` })] })] }), expanded && (_jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-3 border-t border-[#F0F4FA] pt-3", children: [_jsxs("select", { value: compactTypeSelectValue, onChange: (event) => {
                                const value = event.target.value;
                                if (!value) {
                                    handleTypeChange('all');
                                    return;
                                }
                                if (value === 'DEPOSIT') {
                                    handleTypeChange('deposit');
                                    return;
                                }
                                if (value === 'WITHDRAWAL') {
                                    handleTypeChange('withdrawal');
                                }
                            }, className: "min-w-[130px] rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240]", children: [_jsx("option", { value: "", children: "All Types" }), _jsx("option", { value: "DEPOSIT", children: "Deposit" }), _jsx("option", { value: "WITHDRAWAL", children: "Withdrawal" })] }), _jsxs("select", { value: compactStatusSelectValue, onChange: (event) => {
                                const raw = event.target.value;
                                if (!raw) {
                                    handleStatusChange('all');
                                    return;
                                }
                                handleStatusChange(raw.toLowerCase());
                            }, className: "min-w-[130px] rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240]", children: [_jsx("option", { value: "", children: "All Status" }), _jsx("option", { value: "COMPLETED", children: "Completed" }), _jsx("option", { value: "PENDING", children: "Pending" }), _jsx("option", { value: "FAILED", children: "Failed" }), _jsx("option", { value: "CANCELLED", children: "Cancelled" })] }), _jsx("input", { type: "number", placeholder: "Min $", value: minAmountValue, onChange: (event) => handleAmountRangeChange(event.target.value, maxAmountValue), className: "w-28 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240] placeholder:text-[#6B82A8]" }), _jsx("input", { type: "number", placeholder: "Max $", value: maxAmountValue, onChange: (event) => handleAmountRangeChange(minAmountValue, event.target.value), className: "w-28 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240] placeholder:text-[#6B82A8]" }), _jsxs(Popover, { children: [_jsx(PopoverTrigger, { asChild: true, children: _jsxs(Button, { type: "button", variant: "outline", className: "flex h-10 items-center gap-2 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 text-sm text-[#0F2240] hover:bg-[#E8F0FB]", children: [_jsx(CalendarIcon, { className: "h-4 w-4" }), dateFrom && dateTo
                                                ? `${format(dateFrom, 'MMM dd')} - ${format(dateTo, 'MMM dd')}`
                                                : 'Date Range'] }) }), _jsx(PopoverContent, { className: "w-auto p-0", align: "start", children: _jsxs("div", { className: "space-y-4 p-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "From Date" }), _jsx(Calendar, { mode: "single", selected: dateFrom, onSelect: setDateFrom, initialFocus: true })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "To Date" }), _jsx(Calendar, { mode: "single", selected: dateTo, onSelect: setDateTo, disabled: (date) => (dateFrom ? date < dateFrom : false) })] }), _jsx(Button, { onClick: handleDateRangeChange, className: "w-full", children: "Apply Date Range" })] }) })] }), _jsx("button", { type: "button", onClick: clearAll, className: "ml-auto text-sm text-[#1E5FA8] underline-offset-2 hover:underline", children: "Clear All" })] }))] }));
    }
    return (_jsx(Card, { children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex flex-col gap-4", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" }), _jsx(Input, { placeholder: "Search by user, transaction ID, or description...", value: filters.search || '', onChange: (event) => handleSearchChange(event.target.value), className: "pl-8" })] }), _jsxs(Button, { variant: "outline", onClick: clearAll, disabled: activeFiltersCount === 0, children: [_jsx(X, { className: "mr-2 h-4 w-4" }), "Clear (", activeFiltersCount, ")"] })] }), _jsxs("div", { className: "flex flex-wrap gap-4", children: [_jsxs(Select, { value: filters.type?.[0] || 'all', onValueChange: handleTypeChange, children: [_jsx(SelectTrigger, { className: "w-[140px]", children: _jsx(SelectValue, { placeholder: "Type" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "all", children: "All Types" }), _jsx(SelectItem, { value: "deposit", children: "Deposit" }), _jsx(SelectItem, { value: "withdrawal", children: "Withdrawal" }), _jsx(SelectItem, { value: "payment", children: "Payment" }), _jsx(SelectItem, { value: "refund", children: "Refund" }), _jsx(SelectItem, { value: "referral_bonus", children: "Referral Bonus" }), _jsx(SelectItem, { value: "fee", children: "Fee" })] })] }), _jsxs(Select, { value: filters.status?.[0] || 'all', onValueChange: handleStatusChange, children: [_jsx(SelectTrigger, { className: "w-[140px]", children: _jsx(SelectValue, { placeholder: "Status" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "all", children: "All Status" }), _jsx(SelectItem, { value: "pending", children: "Pending" }), _jsx(SelectItem, { value: "completed", children: "Completed" }), _jsx(SelectItem, { value: "failed", children: "Failed" }), _jsx(SelectItem, { value: "cancelled", children: "Cancelled" })] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Input, { placeholder: "Min amount", type: "number", className: "w-[120px]", value: minAmountValue, onChange: (event) => handleAmountRangeChange(event.target.value, maxAmountValue) }), _jsx(Input, { placeholder: "Max amount", type: "number", className: "w-[120px]", value: maxAmountValue, onChange: (event) => handleAmountRangeChange(minAmountValue, event.target.value) })] }), _jsxs(Popover, { children: [_jsx(PopoverTrigger, { asChild: true, children: _jsxs(Button, { variant: "outline", className: "w-[200px] justify-start bg-transparent text-left font-normal", children: [_jsx(CalendarIcon, { className: "mr-2 h-4 w-4" }), dateFrom && dateTo
                                                    ? `${format(dateFrom, 'MMM dd')} - ${format(dateTo, 'MMM dd')}`
                                                    : 'Date Range'] }) }), _jsx(PopoverContent, { className: "w-auto p-0", align: "start", children: _jsxs("div", { className: "space-y-4 p-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "From Date" }), _jsx(Calendar, { mode: "single", selected: dateFrom, onSelect: setDateFrom, initialFocus: true })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "To Date" }), _jsx(Calendar, { mode: "single", selected: dateTo, onSelect: setDateTo, disabled: (date) => (dateFrom ? date < dateFrom : false) })] }), _jsx(Button, { onClick: handleDateRangeChange, className: "w-full", children: "Apply Date Range" })] }) })] })] }), activeFiltersCount > 0 && (_jsxs("div", { className: "flex flex-wrap gap-2", children: [filters.search && (_jsxs(Badge, { variant: "secondary", children: ["Search: ", filters.search, _jsx(X, { className: "ml-1 h-3 w-3 cursor-pointer", onClick: () => handleSearchChange('') })] })), filters.type && (_jsxs(Badge, { variant: "secondary", children: ["Type: ", filters.type[0], _jsx(X, { className: "ml-1 h-3 w-3 cursor-pointer", onClick: () => handleTypeChange('all') })] })), filters.status && (_jsxs(Badge, { variant: "secondary", children: ["Status: ", filters.status[0], _jsx(X, { className: "ml-1 h-3 w-3 cursor-pointer", onClick: () => handleStatusChange('all') })] })), filters.amountRange && (_jsxs(Badge, { variant: "secondary", children: ["Amount: $", filters.amountRange.min, " - $", filters.amountRange.max, _jsx(X, { className: "ml-1 h-3 w-3 cursor-pointer", onClick: () => handleAmountRangeChange('', '') })] }))] }))] }) }) }));
}
