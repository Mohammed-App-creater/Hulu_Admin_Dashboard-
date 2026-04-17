import { format } from 'date-fns';
import {
  CalendarIcon,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TransactionFilters as TransactionFiltersType } from '../../types';

interface TransactionFiltersProps {
  filters: TransactionFiltersType;
  onFiltersChange: (filters: TransactionFiltersType) => void;
  onClearFilters: () => void;
  variant?: 'default' | 'compact';
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export function TransactionFilters({
  filters,
  onFiltersChange,
  onClearFilters,
  variant = 'default',
  isExpanded,
  onToggleExpand,
}: TransactionFiltersProps) {
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const expanded = isExpanded ?? false;

  useEffect(() => {
    const start = filters.dateRange?.start
      ? new Date(filters.dateRange.start)
      : undefined;
    const end = filters.dateRange?.end ? new Date(filters.dateRange.end) : undefined;
    setDateFrom(start && !Number.isNaN(start.getTime()) ? start : undefined);
    setDateTo(end && !Number.isNaN(end.getTime()) ? end : undefined);
  }, [filters.dateRange?.start, filters.dateRange?.end]);

  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value || undefined });
  };

  const handleTypeChange = (value: string) => {
    if (value === 'all') {
      onFiltersChange({ ...filters, type: undefined });
      return;
    }
    onFiltersChange({ ...filters, type: [value as any] });
  };

  const handleStatusChange = (value: string) => {
    if (value === 'all') {
      onFiltersChange({ ...filters, status: undefined });
      return;
    }
    onFiltersChange({ ...filters, status: [value as any] });
  };

  const handleAmountRangeChange = (min: string, max: string) => {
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
    if (!dateFrom || !dateTo) return;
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
  const compactActiveCount = useMemo(
    () =>
      [
        filters.type?.[0],
        filters.status?.[0],
        minAmountValue,
        maxAmountValue,
        filters.dateRange?.start && filters.dateRange?.end
          ? `${filters.dateRange.start}:${filters.dateRange.end}`
          : undefined,
      ].filter(Boolean).length,
    [filters.type, filters.status, minAmountValue, maxAmountValue, filters.dateRange]
  );

  const clearAll = () => {
    onClearFilters();
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const searchQuery = filters.search || '';
  const activeCount = compactActiveCount;

  const compactTypeSelectValue = (() => {
    const key = filters.type?.[0];
    if (!key) return '';
    if (key === 'deposit') return 'DEPOSIT';
    if (key === 'withdrawal') return 'WITHDRAWAL';
    return '';
  })();

  const compactStatusSelectValue = (() => {
    const key = filters.status?.[0];
    if (!key) return '';
    return String(key).toUpperCase();
  })();

  if (variant === 'compact') {
    return (
      <div className="w-full overflow-visible rounded-[12px] border border-[#D1DCF0] bg-white px-4 py-3">
        {/* TOP ROW — always visible (same JSX tree as expanded row) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative shrink-0">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B82A8]"
              />
              <input
                type="search"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                className="w-56 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] py-2 pl-8 pr-3 text-sm text-[#0F2240] placeholder:text-[#6B82A8]"
              />
            </div>
            {activeCount > 0 && (
              <span className="shrink-0 rounded-full bg-[#E8F0FB] px-2.5 py-1 text-xs font-medium text-[#1E5FA8]">
                {activeCount} filter{activeCount > 1 ? 's' : ''} active
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleExpand?.()}
            className="relative flex shrink-0 items-center gap-2 rounded-lg border border-[#D1DCF0] bg-white px-4 py-2 text-sm text-[#0F2240] hover:bg-[#F0F4FA]"
          >
            {activeCount > 0 && (
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#1E5FA8]" />
            )}
            <SlidersHorizontal size={14} />
            Filters
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* EXPANDED ROW — only when open, inside compact card */}
        {expanded && (
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#F0F4FA] pt-3">
            <select
              value={compactTypeSelectValue}
              onChange={(event) => {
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
              }}
              className="min-w-[130px] rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240]"
            >
              <option value="">All Types</option>
              <option value="DEPOSIT">Deposit</option>
              <option value="WITHDRAWAL">Withdrawal</option>
            </select>

            <select
              value={compactStatusSelectValue}
              onChange={(event) => {
                const raw = event.target.value;
                if (!raw) {
                  handleStatusChange('all');
                  return;
                }
                handleStatusChange(raw.toLowerCase());
              }}
              className="min-w-[130px] rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240]"
            >
              <option value="">All Status</option>
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <input
              type="number"
              placeholder="Min $"
              value={minAmountValue}
              onChange={(event) =>
                handleAmountRangeChange(event.target.value, maxAmountValue)
              }
              className="w-28 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240] placeholder:text-[#6B82A8]"
            />

            <input
              type="number"
              placeholder="Max $"
              value={maxAmountValue}
              onChange={(event) =>
                handleAmountRangeChange(minAmountValue, event.target.value)
              }
              className="w-28 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 py-2 text-sm text-[#0F2240] placeholder:text-[#6B82A8]"
            />

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="flex h-10 items-center gap-2 rounded-lg border border-[#D1DCF0] bg-[#F0F4FA] px-3 text-sm text-[#0F2240] hover:bg-[#E8F0FB]"
                >
                  <CalendarIcon className="h-4 w-4" />
                  {dateFrom && dateTo
                    ? `${format(dateFrom, 'MMM dd')} - ${format(dateTo, 'MMM dd')}`
                    : 'Date Range'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="space-y-4 p-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">From Date</label>
                    <Calendar
                      mode="single"
                      selected={dateFrom}
                      onSelect={setDateFrom}
                      initialFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">To Date</label>
                    <Calendar
                      mode="single"
                      selected={dateTo}
                      onSelect={setDateTo}
                      disabled={(date) => (dateFrom ? date < dateFrom : false)}
                    />
                  </div>
                  <Button onClick={handleDateRangeChange} className="w-full">
                    Apply Date Range
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            <button
              type="button"
              onClick={clearAll}
              className="ml-auto text-sm text-[#1E5FA8] underline-offset-2 hover:underline"
            >
              Clear All
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, transaction ID, or description..."
                value={filters.search || ''}
                onChange={(event) => handleSearchChange(event.target.value)}
                className="pl-8"
              />
            </div>
            <Button
              variant="outline"
              onClick={clearAll}
              disabled={activeFiltersCount === 0}
            >
              <X className="mr-2 h-4 w-4" />
              Clear ({activeFiltersCount})
            </Button>
          </div>

          <div className="flex flex-wrap gap-4">
            <Select value={filters.type?.[0] || 'all'} onValueChange={handleTypeChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="deposit">Deposit</SelectItem>
                <SelectItem value="withdrawal">Withdrawal</SelectItem>
                <SelectItem value="payment">Payment</SelectItem>
                <SelectItem value="refund">Refund</SelectItem>
                <SelectItem value="referral_bonus">Referral Bonus</SelectItem>
                <SelectItem value="fee">Fee</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.status?.[0] || 'all'}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Input
                placeholder="Min amount"
                type="number"
                className="w-[120px]"
                value={minAmountValue}
                onChange={(event) =>
                  handleAmountRangeChange(event.target.value, maxAmountValue)
                }
              />
              <Input
                placeholder="Max amount"
                type="number"
                className="w-[120px]"
                value={maxAmountValue}
                onChange={(event) =>
                  handleAmountRangeChange(minAmountValue, event.target.value)
                }
              />
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-[200px] justify-start bg-transparent text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFrom && dateTo
                    ? `${format(dateFrom, 'MMM dd')} - ${format(dateTo, 'MMM dd')}`
                    : 'Date Range'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="space-y-4 p-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">From Date</label>
                    <Calendar
                      mode="single"
                      selected={dateFrom}
                      onSelect={setDateFrom}
                      initialFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">To Date</label>
                    <Calendar
                      mode="single"
                      selected={dateTo}
                      onSelect={setDateTo}
                      disabled={(date) => (dateFrom ? date < dateFrom : false)}
                    />
                  </div>
                  <Button onClick={handleDateRangeChange} className="w-full">
                    Apply Date Range
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {filters.search && (
                <Badge variant="secondary">
                  Search: {filters.search}
                  <X
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => handleSearchChange('')}
                  />
                </Badge>
              )}
              {filters.type && (
                <Badge variant="secondary">
                  Type: {filters.type[0]}
                  <X
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => handleTypeChange('all')}
                  />
                </Badge>
              )}
              {filters.status && (
                <Badge variant="secondary">
                  Status: {filters.status[0]}
                  <X
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => handleStatusChange('all')}
                  />
                </Badge>
              )}
              {filters.amountRange && (
                <Badge variant="secondary">
                  Amount: ${filters.amountRange.min} - ${filters.amountRange.max}
                  <X
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => handleAmountRangeChange('', '')}
                  />
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
