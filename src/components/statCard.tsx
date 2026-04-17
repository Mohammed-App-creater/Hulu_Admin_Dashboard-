import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

function kpiDisplay(
  value: string | number | unknown,
  loading: boolean
): string | number {
  if (loading) return '---';
  if (typeof value === 'string' || typeof value === 'number') return value;
  return '—';
}

interface StatCardProps {
  title: string;
  icon: React.ReactNode;
  value: string | number;
  subtitle?: string;
  /** Green trend badge, e.g. "+12%" */
  trend?: string;
  loading?: boolean;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  icon,
  value,
  subtitle,
  trend,
  loading = false,
  className,
}) => {
  return (
    <Card
      className={cn(
        'transition-colors hover:bg-[var(--bg-card-alt)]/80',
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-2xl font-bold text-foreground">
            {kpiDisplay(value, loading)}
          </div>
          {trend && !loading && (
            <span className="shrink-0 rounded-md border border-emerald-200 bg-[#E6F4EA] px-2 py-0.5 text-xs font-semibold text-[#1A7F3C]">
              {trend}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-muted-foreground">
            {loading ? '--' : subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
