import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, } from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent, } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
const BRAND_FILTER_TRIGGER = 'border-border bg-[var(--bg-input)] text-foreground placeholder:text-muted-foreground shadow-none [&_svg]:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/30';
const BRAND_SELECT_CONTENT = 'border-border bg-card text-foreground [&_[data-slot=select-item]]:focus:bg-[var(--bg-page)] [&_[data-slot=select-item]]:focus:text-foreground';
export function GenericFiltersUI({ filters, onFiltersChange, onClearFilters, filterOptions, brandVariant = false, }) {
    const [dateValues, setDateValues] = useState({});
    const activeFiltersCount = Object.keys(filters).filter((key) => filters[key] !== undefined).length;
    const handleFilterChange = (key, value) => {
        onFiltersChange({
            ...filters,
            [key]: value !== undefined ? value : undefined,
        });
    };
    const handleDateChange = (key, date) => {
        setDateValues((prev) => ({ ...prev, [key]: date }));
        handleFilterChange(key, date ? date.toISOString() : undefined);
    };
    return (_jsx(Card, { className: brandVariant
            ? 'rounded-[12px] border-border bg-card shadow-[var(--shadow)]'
            : undefined, children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex flex-col gap-4", children: [_jsxs("div", { className: "flex items-center gap-4 flex-wrap", children: [filterOptions.map((option) => {
                                switch (option.type) {
                                    case 'select':
                                        return (_jsxs(Select, { value: filters[option.key] || 'all', onValueChange: (value) => handleFilterChange(option.key, value === 'all' ? undefined : value), children: [_jsx(SelectTrigger, { className: brandVariant
                                                        ? `w-[160px] ${BRAND_FILTER_TRIGGER}`
                                                        : 'w-[160px]', children: _jsx(SelectValue, { placeholder: option.label }) }), _jsxs(SelectContent, { className: brandVariant ? BRAND_SELECT_CONTENT : undefined, children: [_jsxs(SelectItem, { value: "all", children: ["All ", option.label] }), option.options?.map((opt) => (_jsx(SelectItem, { value: opt, children: opt }, opt)))] })] }, option.key));
                                    case 'search':
                                    case 'number':
                                        return (_jsx(Input, { type: option.type === 'number' ? 'number' : 'text', placeholder: option.label, value: filters[option.key] || '', onChange: (e) => handleFilterChange(option.key, option.type === 'number'
                                                ? Number(e.target.value)
                                                : e.target.value), className: brandVariant
                                                ? `w-[200px] ${BRAND_FILTER_TRIGGER}`
                                                : 'w-[200px]' }, option.key));
                                    case 'boolean':
                                        return (_jsxs(Select, { value: filters[option.key] === true
                                                ? 'true'
                                                : filters[option.key] === false
                                                    ? 'false'
                                                    : 'all', onValueChange: (val) => handleFilterChange(option.key, val === 'true'
                                                ? true
                                                : val === 'false'
                                                    ? false
                                                    : undefined), children: [_jsx(SelectTrigger, { className: brandVariant
                                                        ? `w-[160px] ${BRAND_FILTER_TRIGGER}`
                                                        : 'w-[160px]', children: _jsx(SelectValue, { placeholder: option.label }) }), _jsxs(SelectContent, { className: brandVariant ? BRAND_SELECT_CONTENT : undefined, children: [_jsxs(SelectItem, { value: "all", children: ["All ", option.label] }), _jsx(SelectItem, { value: "true", children: "Yes" }), _jsx(SelectItem, { value: "false", children: "No" })] })] }, option.key));
                                    case 'date':
                                        const selectedDate = dateValues[option.key];
                                        return (_jsxs(Popover, { children: [_jsx(PopoverTrigger, { asChild: true, children: _jsxs(Button, { variant: "outline", className: brandVariant
                                                            ? 'w-[200px] justify-start border-border bg-[var(--bg-input)] text-left font-normal text-foreground hover:bg-[var(--bg-page)] hover:text-foreground [&_svg]:text-muted-foreground'
                                                            : 'w-[200px] justify-start text-left font-normal bg-transparent', children: [_jsx(CalendarIcon, { className: "mr-2 h-4 w-4" }), selectedDate
                                                                ? format(selectedDate, 'MMM dd yyyy')
                                                                : option.label] }) }), _jsx(PopoverContent, { className: brandVariant
                                                        ? 'w-auto border-border bg-card p-0 text-foreground'
                                                        : 'w-auto p-0', align: "start", children: _jsxs("div", { className: "p-4 space-y-4", children: [_jsx(Calendar, { mode: "single", selected: selectedDate, onSelect: (date) => handleDateChange(option.key, date), initialFocus: true }), _jsx(Button, { onClick: () => handleDateChange(option.key, selectedDate), className: brandVariant ? 'w-full' : 'w-full', children: "Apply" })] }) })] }, option.key));
                                    default:
                                        return null;
                                }
                            }), _jsxs(Button, { variant: "outline", onClick: onClearFilters, disabled: activeFiltersCount === 0, className: brandVariant
                                    ? 'border-border bg-card text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground disabled:opacity-40'
                                    : undefined, children: [_jsx(X, { className: "h-4 w-4 mr-2" }), "Clear (", activeFiltersCount, ")"] })] }), activeFiltersCount > 0 && (_jsx("div", { className: "flex flex-wrap gap-2", children: Object.entries(filters).map(([key, value]) => {
                            if (value === undefined)
                                return null;
                            return (_jsxs(Badge, { variant: "secondary", className: brandVariant
                                    ? 'border border-border bg-[var(--bg-card-alt)] text-muted-foreground'
                                    : undefined, children: [key, ":", ' ', Array.isArray(value) ? value.join(', ') : String(value)] }, key));
                        }) }))] }) }) }));
}
