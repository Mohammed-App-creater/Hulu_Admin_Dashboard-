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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{loading ? '---' : value}</div>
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
