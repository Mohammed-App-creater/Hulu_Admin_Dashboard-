import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface StatCardProps {
  title: string;
  icon: React.ReactNode;
  value: string | number;
  subtitle?: string;
  loading?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  icon,
  value,
  subtitle,
  loading = false,
}) => {
  return (
    <Card className="border-l-4 border-l-primary/20 hover:border-l-primary/40 transition-colors">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-primary/80">{title}</CardTitle>
        <div className="text-primary/60">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-primary">{loading ? '---' : value}</div>
        {subtitle && (
          <p className="text-xs text-muted-foreground">
            {loading ? '--' : subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
