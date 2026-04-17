import { ChevronDown, UserCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '@/components/statCard';
import {
  useActiveJobAnalytics,
  useReferralAnalytics,
  useUserAnalytics,
  useWalletAnalytics,
} from '../hooks/useApi';
import type {
  JobStats,
  ReferralData,
  ReferralStats,
  UserStats,
  WalletStats,
} from '@/types';

const CHART = {
  workers: '#1E5FA8',
  companies: '#5B9BD5',
  bar: '#1E5FA8',
  border: '#D1DCF0',
  muted: '#6B82A8',
  foreground: '#0F2240',
} as const;

const tooltipStyle = {
  backgroundColor: '#FFFFFF',
  border: `1px solid ${CHART.border}`,
  borderRadius: 8,
  color: CHART.foreground,
};

const panelClass =
  'bg-white border border-[#D1DCF0] rounded-[12px] p-6';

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

const jobCategoryData = [
  { name: 'Pipe Fitting', count: 342 },
  { name: 'Electrical', count: 201 },
  { name: 'Masonry', count: 134 },
  { name: 'Welding', count: 98 },
  { name: 'Carpentry', count: 76 },
];

const activityItems = [
  {
    dot: 'bg-green-500',
    title: 'New company verified',
    subtitle: 'TechCorp Inc. completed verification',
    time: '5 min ago',
  },
  {
    dot: 'bg-blue-500',
    title: 'Large transaction processed',
    subtitle: '$5,000 payment completed',
    time: '12 min ago',
  },
  {
    dot: 'bg-purple-500',
    title: 'Job milestone reached',
    subtitle: 'E-commerce project 75% complete',
    time: '25 min ago',
  },
  {
    dot: 'bg-orange-500',
    title: 'Worker certification approved',
    subtitle: 'React certification verified',
    time: '1 hour ago',
  },
];

function formatCurrency(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '$0';
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toLocaleString()}`;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || '?';
}

export function Analytics() {
  const { data: userAnalytics, isLoading: userLoading, error: userError } =
    useUserAnalytics();
  const {
    data: walletAnalytics,
    isLoading: walletLoading,
    error: walletError,
  } = useWalletAnalytics();
  const {
    data: referralAnalytics,
    isLoading: referralLoading,
    error: referralError,
  } = useReferralAnalytics();
  const {
    data: activeJobsAnalytics,
    isLoading: jobsLoading,
    error: jobsError,
  } = useActiveJobAnalytics();

  const loading =
    userLoading || walletLoading || referralLoading || jobsLoading;
  const error = userError || walletError || referralError || jobsError;

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">
            Analytics &amp; Reporting
          </h1>
          <p className="text-[#6B82A8]">
            Comprehensive platform insights and performance metrics.
          </p>
        </div>
        <div className={panelClass}>
          <h3 className="text-lg font-semibold text-red-600">
            Error Loading Analytics
          </h3>
          <p className="mt-2 text-[#6B82A8]">
            There was an error loading the analytics data. Please try again
            later.
          </p>
        </div>
      </div>
    );
  }

  const userStats = (userAnalytics as UserStats | undefined) ?? {
    ADMIN: 0,
    WORKER: 0,
    COMPANY: 0,
    OWNER: 0,
    BROKER: 0,
  };
  const walletStats = (walletAnalytics as WalletStats | undefined) ?? {
    totalBalance: 0,
    transactionCounts: { DEPOSIT: 0, WITHDRAWAL: 0, REFERAL_REWARD: 0 },
  };
  const jobStats = (activeJobsAnalytics as JobStats | undefined) ?? {
    totalJobs: 0,
    completedJobs: 0,
    inProgressJobs: 0,
    activeJobs: 0,
  };
  const referralStats = referralAnalytics as ReferralStats | undefined;

  const totalUsers = (userStats.WORKER ?? 0) + (userStats.COMPANY ?? 0);
  const workersThisMonth = userStats.WORKER ?? 0;

  const activeJobsTrendRaw =
    (jobStats as JobStats & { activeJobsThisMonth?: number })
      ?.activeJobsThisMonth ?? jobStats?.completedJobs ?? null;
  const activeJobsTrend =
    activeJobsTrendRaw != null && !Number.isNaN(Number(activeJobsTrendRaw))
      ? `+${activeJobsTrendRaw}`
      : '+12%';

  const totalWallets = Number(walletStats.totalBalance ?? 0);
  const walletDisplay = formatCurrency(totalWallets);

  const completedJobs = Number(jobStats?.completedJobs ?? 0);
  const inProgressJobs = Number(jobStats?.inProgressJobs ?? 0);
  const totalJobs = Number(jobStats?.totalJobs ?? 0);
  const activeWorkers = Number(userStats?.WORKER ?? 0);

  const totalReferrals = Number(referralStats?.totalReferrals ?? 0);
  const successfulReferrals = Number(referralStats?.successfulReferrals ?? 0);
  const conversionRate =
    totalReferrals > 0
      ? `${((successfulReferrals / totalReferrals) * 100).toFixed(1)}%`
      : '0%';
  const totalRewardsPaid = Number(referralStats?.totalReferralRewards ?? 0);
  const topReferrers: ReferralData[] = referralStats?.topReferrers ?? [];

  const kpis = [
    {
      title: 'Total Users',
      value: totalUsers.toLocaleString(),
      subtitle: `+${workersThisMonth} this month`,
      trend: workersThisMonth > 0 ? `+${workersThisMonth}` : undefined,
    },
    {
      title: 'Active Jobs',
      value: (jobStats.activeJobs ?? 0).toLocaleString(),
      subtitle: `${activeJobsTrend} this month`,
      trend: activeJobsTrend,
    },
    {
      title: 'Total Wallets',
      value: walletDisplay,
      subtitle: 'Platform balance',
      trend: undefined,
    },
    {
      title: 'Total Referrals',
      value: totalReferrals.toLocaleString(),
      subtitle: `+${successfulReferrals} this month`,
      trend: undefined,
    },
  ];

  const platformRows = [
    { label: 'Active Workers', value: activeWorkers },
    { label: 'Jobs Posted', value: totalJobs },
    { label: 'Completed Jobs', value: completedJobs },
    { label: 'In-Progress Jobs', value: inProgressJobs },
  ];
  const platformMax = Math.max(1, ...platformRows.map((r) => r.value));

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">
            Analytics &amp; Reporting
          </h1>
          <p className="text-[#6B82A8]">
            Comprehensive platform insights and performance metrics.
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-[#D1DCF0] bg-white px-4 py-2 text-sm text-[#0F2240] hover:bg-[#F0F4FA]"
        >
          Last 30 Days
          <ChevronDown size={14} />
        </button>
      </div>

      {/* KPI ROW */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <StatCard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            subtitle={kpi.subtitle}
            trend={kpi.trend}
            icon={null}
            loading={loading}
          />
        ))}
      </div>

      {/* CHARTS ROW */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className={panelClass}>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[#0F2240]">
              User Growth
            </h3>
            <p className="text-sm text-[#6B82A8]">
              Workers and companies over the last 9 months
            </p>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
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
                  hide={false}
                  tick={{ fill: CHART.muted, fontSize: 12 }}
                  axisLine={{ stroke: CHART.border }}
                  tickLine={{ stroke: CHART.border }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={{ color: CHART.muted }}
                />
                <Legend wrapperStyle={{ color: CHART.muted, fontSize: 12 }} />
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
        </div>

        <div className={panelClass}>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[#0F2240]">
              Job Categories
            </h3>
            <p className="text-sm text-[#6B82A8]">
              Top 5 most popular categories
            </p>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={jobCategoryData}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 0 }}
              >
                <CartesianGrid
                  stroke={CHART.border}
                  strokeOpacity={0.9}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fill: CHART.muted, fontSize: 12 }}
                  axisLine={{ stroke: CHART.border }}
                  tickLine={{ stroke: CHART.border }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fill: CHART.foreground, fontSize: 12 }}
                  axisLine={{ stroke: CHART.border }}
                  tickLine={{ stroke: CHART.border }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={{ color: CHART.muted }}
                />
                <Bar
                  dataKey="count"
                  name="Jobs"
                  fill={CHART.bar}
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className={panelClass}>
          <div className="mb-2">
            <h3 className="text-lg font-semibold text-[#0F2240]">
              Referral Program
            </h3>
            <p className="text-sm text-[#6B82A8]">
              Referral statistics and performance
            </p>
          </div>
          <div>
            <div className="flex justify-between border-b border-[#F0F4FA] py-3">
              <span className="text-[#6B82A8]">Total Referrals</span>
              <span className="font-semibold text-[#0F2240]">
                {totalReferrals.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between border-b border-[#F0F4FA] py-3">
              <span className="text-[#6B82A8]">Successful Referrals</span>
              <span className="font-semibold text-[#0F2240]">
                {successfulReferrals.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between border-b border-[#F0F4FA] py-3">
              <span className="text-[#6B82A8]">Conversion Rate</span>
              <span className="font-semibold text-[#0F2240]">
                {conversionRate}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#6B82A8]">Total Rewards Paid</span>
              <span className="font-semibold text-[#0F2240]">
                {formatCurrency(totalRewardsPaid)}
              </span>
            </div>
          </div>
        </div>

        <div className={panelClass}>
          <div className="mb-2">
            <h3 className="text-lg font-semibold text-[#0F2240]">
              Platform Performance
            </h3>
            <p className="text-sm text-[#6B82A8]">Key performance indicators</p>
          </div>
          <div className="space-y-3">
            {platformRows.map((row) => {
              const pct = Math.round((row.value / platformMax) * 100);
              return (
                <div key={row.label} className="border-b border-[#F0F4FA] pb-3">
                  <div className="flex justify-between">
                    <span className="text-[#6B82A8]">{row.label}</span>
                    <span className="font-semibold text-[#0F2240]">
                      {row.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0F4FA]">
                    <div
                      className="h-full rounded-full bg-[#1E5FA8]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className={panelClass}>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[#0F2240]">
              Top Referrers
            </h3>
            <p className="text-sm text-[#6B82A8]">
              Users generating the most referrals
            </p>
          </div>
          {topReferrers.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <div className="rounded-full bg-[#F0F4FA] p-3">
                <UserCheck className="h-6 w-6 text-[#6B82A8]" />
              </div>
              <p className="font-medium text-[#0F2240]">
                No referral data yet
              </p>
              <p className="text-sm text-[#6B82A8]">
                Top referrers will appear here once users start sharing.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {topReferrers.slice(0, 5).map((r) => (
                <div
                  key={r.userId}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8F0FB] text-sm font-semibold text-[#1E5FA8]">
                      {initials(r.userName)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#0F2240]">
                        {r.userName}
                      </p>
                      <p className="text-xs text-[#6B82A8]">
                        {r.successfulReferrals}/{r.referralCount} successful
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#E6F4EA] px-2.5 py-1 text-xs font-semibold text-[#1A7F3C]">
                    {r.referralCount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={panelClass}>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[#0F2240]">
              Recent Activity
            </h3>
            <p className="text-sm text-[#6B82A8]">Latest platform activities</p>
          </div>
          <div className="space-y-4">
            {activityItems.map((item) => (
              <div key={item.title} className="flex items-center gap-4">
                <div className={`h-2 w-2 rounded-full ${item.dot}`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#0F2240]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#6B82A8]">{item.subtitle}</p>
                </div>
                <span className="rounded-full bg-[#F0F4FA] px-2.5 py-1 text-xs text-[#6B82A8]">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
