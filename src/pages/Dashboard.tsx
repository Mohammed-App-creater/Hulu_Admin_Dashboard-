import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Users,
  Briefcase,
  Building2,
  MapPin,
  UserPlus,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from 'recharts';
import StatCard from '@/components/statCard';
import { cn } from '@/lib/utils';

/** Static mock dashboard only — no API hooks or loading gates. */
const CHART = {
  workers: '#1E5FA8',
  companies: '#5B9BD5',
  bar: '#1E5FA8',
  border: '#D1DCF0',
  muted: '#6B82A8',
  foreground: '#0F2240',
} as const;

const chartCardClass =
  'rounded-[12px] border border-[#D1DCF0] bg-white shadow-[var(--shadow)]';

/** User Growth — 9 months (mock) */
const userGrowthData = [
  { month: 'Aug', workers: 120, companies: 30 },
  { month: 'Sep', workers: 145, companies: 38 },
  { month: 'Oct', workers: 160, companies: 42 },
  { month: 'Nov', workers: 190, companies: 51 },
  { month: 'Dec', workers: 210, companies: 58 },
  { month: 'Jan', workers: 245, companies: 67 },
  { month: 'Feb', workers: 280, companies: 74 },
  { month: 'Mar', workers: 320, companies: 89 },
  { month: 'Apr', workers: 370, companies: 102 },
];

/** Job Assignments — 8 weeks (mock) */
const jobData = [
  { week: 'W1', jobs: 24 },
  { week: 'W2', jobs: 31 },
  { week: 'W3', jobs: 28 },
  { week: 'W4', jobs: 42 },
  { week: 'W5', jobs: 38 },
  { week: 'W6', jobs: 47 },
  { week: 'W7', jobs: 53 },
  { week: 'W8', jobs: 61 },
];

/** All string literals so StatCard never receives objects */
const KPI_STATS: {
  title: string;
  value: string;
  trend: string;
  icon: LucideIcon;
}[] = [
  {
    title: 'Total Users',
    value: '452',
    trend: '+8%',
    icon: Users,
  },
  {
    title: 'Active Jobs',
    value: '342',
    trend: '+12%',
    icon: MapPin,
  },
  {
    title: 'Total Wallets',
    value: '$3.2M',
    trend: '+5%',
    icon: Wallet,
  },
  {
    title: 'Referrals',
    value: '89',
    trend: '+15%',
    icon: UserPlus,
  },
];

const RECENT_ACTIVITY = [
  {
    dot: 'bg-emerald-500',
    title: 'New company registration',
    detail: 'Hulu Constructions East joined the platform',
    time: '2 min ago',
  },
  {
    dot: 'bg-[#1E5FA8]',
    title: 'Job completed',
    detail: 'Site survey — Downtown tower project',
    time: '15 min ago',
  },
  {
    dot: 'bg-amber-500',
    title: 'Payment processed',
    detail: '$4,200 payout to worker account',
    time: '1 hour ago',
  },
  {
    dot: 'bg-violet-500',
    title: 'Worker verification',
    detail: "Portfolio approved — James O'Brien",
    time: '2 hours ago',
  },
] as const;

const QUICK_ACTIONS = [
  { label: 'Review pending users', icon: Users, count: 5, variant: 'destructive' as const },
  { label: 'Verify companies', icon: Building2, count: 3, variant: 'secondary' as const },
  { label: 'Review flagged jobs', icon: Briefcase, count: 2, variant: 'secondary' as const },
  { label: 'Process withdrawals', icon: Wallet, count: 8, variant: 'secondary' as const },
] as const;

const chartTooltipStyle = {
  backgroundColor: '#FFFFFF',
  border: `1px solid ${CHART.border}`,
  borderRadius: 8,
  color: CHART.foreground,
};

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Hulu Connect admin — overview of users, jobs, and platform activity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_STATS.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            icon={<stat.icon className="h-4 w-4" />}
            value={stat.value}
            trend={stat.trend}
            loading={false}
          />
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className={chartCardClass}>
          <CardHeader>
            <CardTitle className="text-foreground">User Growth</CardTitle>
            <CardDescription>
              Workers and companies over the last 9 months
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[280px] w-full min-h-[280px]">
              <ResponsiveContainer width="100%" height="100%" minHeight={280}>
                <LineChart
                  data={userGrowthData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={CHART.border}
                    strokeOpacity={0.9}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: CHART.muted, fontSize: 12 }}
                    axisLine={{ stroke: CHART.border }}
                    tickLine={{ stroke: CHART.border }}
                  />
                  <YAxis
                    tick={{ fill: CHART.muted, fontSize: 12 }}
                    axisLine={{ stroke: CHART.border }}
                    tickLine={{ stroke: CHART.border }}
                  />
                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelStyle={{ color: CHART.muted }}
                  />
                  <Legend
                    wrapperStyle={{ color: CHART.muted, fontSize: 12 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="workers"
                    name="Workers"
                    stroke={CHART.workers}
                    strokeWidth={2}
                    dot={{ fill: CHART.workers, r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="companies"
                    name="Companies"
                    stroke={CHART.companies}
                    strokeWidth={2}
                    dot={{ fill: CHART.companies, r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className={chartCardClass}>
          <CardHeader>
            <CardTitle className="text-foreground">
              Job Assignments per Week
            </CardTitle>
            <CardDescription>Eight weeks of assignment volume</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[280px] w-full min-h-[280px]">
              <ResponsiveContainer width="100%" height="100%" minHeight={280}>
                <BarChart
                  data={jobData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={CHART.border}
                    strokeOpacity={0.9}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="week"
                    tick={{ fill: CHART.muted, fontSize: 12 }}
                    axisLine={{ stroke: CHART.border }}
                    tickLine={{ stroke: CHART.border }}
                  />
                  <YAxis
                    tick={{ fill: CHART.muted, fontSize: 12 }}
                    axisLine={{ stroke: CHART.border }}
                    tickLine={{ stroke: CHART.border }}
                  />
                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelStyle={{ color: CHART.muted }}
                  />
                  <Bar
                    dataKey="jobs"
                    name="Jobs"
                    fill={CHART.bar}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className={chartCardClass}>
          <CardHeader>
            <CardTitle className="text-foreground">Recent Activity</CardTitle>
            <CardDescription>Latest platform events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {RECENT_ACTIVITY.map((item) => (
                <div
                  key={item.title + item.time}
                  className="flex items-start gap-4"
                >
                  <div
                    className={cn('mt-1.5 size-2 shrink-0 rounded-full', item.dot)}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                  </div>
                  <Badge
                    variant="secondary"
                    className="shrink-0 border border-[#D1DCF0] bg-[var(--bg-card-alt)] font-normal text-muted-foreground"
                  >
                    {item.time}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className={chartCardClass}>
          <CardHeader>
            <CardTitle className="text-foreground">Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Button
                key={action.label}
                type="button"
                variant="outline"
                className="h-auto justify-between border-[#D1DCF0] bg-white py-3 text-left text-foreground hover:bg-[var(--bg-page)]"
              >
                <span className="flex items-center gap-2">
                  <action.icon className="size-4 text-primary" />
                  <span className="text-sm font-medium">{action.label}</span>
                </span>
                <Badge
                  variant={action.variant}
                  className={
                    action.variant === 'secondary'
                      ? 'border border-[#D1DCF0] bg-[var(--accent-light)] text-primary'
                      : undefined
                  }
                >
                  {action.count}
                </Badge>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
