import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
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
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { GenericFilters } from '@/types';

type FilterOptionType = 'select' | 'date' | 'search' | 'number' | 'boolean';

export interface FilterOption {
  key: string;
  label: string;
  type: FilterOptionType;
  options?: string[]; // only for select
}

interface GenericFiltersUIProps<T extends GenericFilters> {
  filters: T;
  onFiltersChange: (filters: T) => void;
  onClearFilters: () => void;
  filterOptions: FilterOption[];
}

export function GenericFiltersUI<T extends GenericFilters>({
  filters,
  onFiltersChange,
  onClearFilters,
  filterOptions,
}: GenericFiltersUIProps<T>) {
  const [dateValues, setDateValues] = useState<
    Record<string, Date | undefined>
  >({});

  const activeFiltersCount = Object.keys(filters).filter(
    (key) => filters[key] !== undefined
  ).length;

  const handleFilterChange = (key: string, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value !== undefined ? value : undefined,
    });
  };

  const handleDateChange = (key: string, date?: Date) => {
    setDateValues((prev) => ({ ...prev, [key]: date }));
    handleFilterChange(key, date ? date.toISOString() : undefined);
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            {filterOptions.map((option) => {
              switch (option.type) {
                case 'select':
                  return (
                    <Select
                      key={option.key}
                      value={(filters[option.key] as string) || 'all'}
                      onValueChange={(value) =>
                        handleFilterChange(
                          option.key,
                          value === 'all' ? undefined : value
                        )
                      }
                    >
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder={option.label} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All {option.label}</SelectItem>
                        {option.options?.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );

                case 'search':
                case 'number':
                  return (
                    <Input
                      key={option.key}
                      type={option.type === 'number' ? 'number' : 'text'}
                      placeholder={option.label}
                      value={(filters[option.key] as string | number) || ''}
                      onChange={(e) =>
                        handleFilterChange(
                          option.key,
                          option.type === 'number'
                            ? Number(e.target.value)
                            : e.target.value
                        )
                      }
                      className="w-[200px]"
                    />
                  );

                case 'boolean':
                  return (
                    <Select
                      key={option.key}
                      value={
                        filters[option.key] === true
                          ? 'true'
                          : filters[option.key] === false
                          ? 'false'
                          : 'all'
                      }
                      onValueChange={(val) =>
                        handleFilterChange(
                          option.key,
                          val === 'true'
                            ? true
                            : val === 'false'
                            ? false
                            : undefined
                        )
                      }
                    >
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder={option.label} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All {option.label}</SelectItem>
                        <SelectItem value="true">Yes</SelectItem>
                        <SelectItem value="false">No</SelectItem>
                      </SelectContent>
                    </Select>
                  );

                case 'date':
                  const selectedDate = dateValues[option.key];
                  return (
                    <Popover key={option.key}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-[200px] justify-start text-left font-normal bg-transparent"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate
                            ? format(selectedDate, 'MMM dd yyyy')
                            : option.label}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <div className="p-4 space-y-4">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={(date) =>
                              handleDateChange(option.key, date)
                            }
                            initialFocus
                          />
                          <Button
                            onClick={() =>
                              handleDateChange(option.key, selectedDate)
                            }
                            className="w-full"
                          >
                            Apply
                          </Button>
                        </div>
                      </PopoverContent>
                    </Popover>
                  );

                default:
                  return null;
              }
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
                if (value === undefined) return null;
                return (
                  <Badge key={key} variant="secondary">
                    {key}:{' '}
                    {Array.isArray(value) ? value.join(', ') : String(value)}
                    {/* <X
                      className="h-3 w-3 ml-1 cursor-pointer"
                      onClick={() => handleFilterChange(key, undefined)}
                    /> */}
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
