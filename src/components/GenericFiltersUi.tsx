import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, Search } from 'lucide-react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import { GenericFilters } from '@/types';

type FilterOptionType = 'select' | 'date' | 'search';

export interface FilterOption {
  key: string;
  label: string;
  type: FilterOptionType;
  options?: string[]; // for select
}

interface GenericFiltersUIProps<T extends GenericFilters> {
  filters: T;
  onFiltersChange: (filters: T) => void;
  onClearFilters: () => void;
  searchKey?: keyof T; // search input key
  filterOptions?: FilterOption[]; // dropdowns and date pickers
}

export function GenericFiltersUI<T extends GenericFilters>({
  filters,
  onFiltersChange,
  onClearFilters,
  searchKey,
  filterOptions = [],
}: GenericFiltersUIProps<T>) {
  const [dateRanges, setDateRanges] = useState<
    Record<string, { from?: Date; to?: Date }>
  >({});

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  const handleSearchChange = (value: string) => {
    if (!searchKey) return;
    onFiltersChange({ ...filters, [searchKey]: value || undefined });
  };

  const handleSelectChange = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value === 'all' ? undefined : value });
  };

  const handleDateApply = (key: string) => {
    const range = dateRanges[key];
    if (range?.from && range?.to) {
      onFiltersChange({
        ...filters,
        [key]: `${range.from.toISOString()},${range.to.toISOString()}`,
      });
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            {searchKey && (
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={`Search by ${String(searchKey)}`}
                  value={(filters[searchKey] as string | undefined) || ''}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-8"
                />
              </div>
            )}

            {filterOptions.map((option) => {
              if (option.type === 'select' && option.options) {
                return (
                  <Select
                    key={option.key}
                    value={(filters[option.key] as string) || 'all'}
                    onValueChange={(value) =>
                      handleSelectChange(option.key, value)
                    }
                  >
                    <SelectTrigger className="w-[160px]">
                      <SelectValue placeholder={option.label} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All {option.label}</SelectItem>
                      {option.options.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                );
              } else if (option.type === 'date') {
                const range = dateRanges[option.key] || {};
                return (
                  <Popover key={option.key}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-[200px] justify-start text-left font-normal bg-transparent"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {range.from && range.to
                          ? `${format(range.from, 'MMM dd')} - ${format(
                              range.to,
                              'MMM dd'
                            )}`
                          : option.label}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <div className="p-4 space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">From</label>
                          <Calendar
                            mode="single"
                            selected={range.from}
                            onSelect={(date) =>
                              setDateRanges((prev) => ({
                                ...prev,
                                [option.key]: {
                                  ...prev[option.key],
                                  from: date,
                                },
                              }))
                            }
                            initialFocus
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">To</label>
                          <Calendar
                            mode="single"
                            selected={range.to}
                            disabled={(date) =>
                              range.from ? date < range.from : false
                            }
                            onSelect={(date) =>
                              setDateRanges((prev) => ({
                                ...prev,
                                [option.key]: { ...prev[option.key], to: date },
                              }))
                            }
                          />
                        </div>
                        <Button
                          onClick={() => handleDateApply(option.key)}
                          className="w-full"
                        >
                          Apply
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                );
              }
              return null;
            })}

            <Button
              variant="outline"
              onClick={onClearFilters}
              disabled={activeFiltersCount === 0}
            >
              <X className="h-4 w-4 mr-2" />
              Clear ({activeFiltersCount})
            </Button>
          </div>

          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(filters).map(([key, value]) => {
                if (!value) return null;
                return (
                  <Badge key={key} variant="secondary">
                    {key}: {Array.isArray(value) ? value.join(', ') : value}
                    <X
                      className="h-3 w-3 ml-1 cursor-pointer"
                      onClick={() =>
                        onFiltersChange({ ...filters, [key]: undefined })
                      }
                    />
                  </Badge>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
