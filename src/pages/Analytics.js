import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronDown, UserCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, } from 'recharts';
import StatCard from '@/components/statCard';
import { useActiveJobAnalytics, useReferralAnalytics, useUserAnalytics, useWalletAnalytics, } from '../hooks/useApi';
const CHART = {
    workers: '#1E5FA8',
    companies: '#5B9BD5',
    bar: '#1E5FA8',
    border: '#D1DCF0',
    muted: '#6B82A8',
    foreground: '#0F2240',
};
const tooltipStyle = {
    backgroundColor: '#FFFFFF',
    border: `1px solid ${CHART.border}`,
    borderRadius: 8,
    color: CHART.foreground,
};
const panelClass = 'bg-white border border-[#D1DCF0] rounded-[12px] p-6';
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
function formatCurrency(value) {
    if (!Number.isFinite(value) || value <= 0)
        return '$0';
    if (value >= 1000000)
        return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000)
        return `$${(value / 1000).toFixed(1)}K`;
    return `$${value.toLocaleString()}`;
}
function initials(name) {
    const parts = name.trim().split(/\s+/).slice(0, 2);
    return parts.map((p) => p.charAt(0).toUpperCase()).join('') || '?';
}
export function Analytics() {
    const { data: userAnalytics, isLoading: userLoading, error: userError } = useUserAnalytics();
    const { data: walletAnalytics, isLoading: walletLoading, error: walletError, } = useWalletAnalytics();
    const { data: referralAnalytics, isLoading: referralLoading, error: referralError, } = useReferralAnalytics();
    const { data: activeJobsAnalytics, isLoading: jobsLoading, error: jobsError, } = useActiveJobAnalytics();
    const loading = userLoading || walletLoading || referralLoading || jobsLoading;
    const error = userError || walletError || referralError || jobsError;
    if (error) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-[#0F2240]", children: "Analytics & Reporting" }), _jsx("p", { className: "text-[#6B82A8]", children: "Comprehensive platform insights and performance metrics." })] }), _jsxs("div", { className: panelClass, children: [_jsx("h3", { className: "text-lg font-semibold text-red-600", children: "Error Loading Analytics" }), _jsx("p", { className: "mt-2 text-[#6B82A8]", children: "There was an error loading the analytics data. Please try again later." })] })] }));
    }
    const userStats = userAnalytics ?? {
        ADMIN: 0,
        WORKER: 0,
        COMPANY: 0,
        OWNER: 0,
        BROKER: 0,
    };
    const walletStats = walletAnalytics ?? {
        totalBalance: 0,
        transactionCounts: { DEPOSIT: 0, WITHDRAWAL: 0, REFERAL_REWARD: 0 },
    };
    const jobStats = activeJobsAnalytics ?? {
        totalJobs: 0,
        completedJobs: 0,
        inProgressJobs: 0,
        activeJobs: 0,
    };
    const referralStats = referralAnalytics;
    const totalUsers = (userStats.WORKER ?? 0) + (userStats.COMPANY ?? 0);
    const workersThisMonth = userStats.WORKER ?? 0;
    const activeJobsTrendRaw = jobStats
        ?.activeJobsThisMonth ?? jobStats?.completedJobs ?? null;
    const activeJobsTrend = activeJobsTrendRaw != null && !Number.isNaN(Number(activeJobsTrendRaw))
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
    const conversionRate = totalReferrals > 0
        ? `${((successfulReferrals / totalReferrals) * 100).toFixed(1)}%`
        : '0%';
    const totalRewardsPaid = Number(referralStats?.totalReferralRewards ?? 0);
    const topReferrers = referralStats?.topReferrers ?? [];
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
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 md:flex-row md:items-start", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-[#0F2240]", children: "Analytics & Reporting" }), _jsx("p", { className: "text-[#6B82A8]", children: "Comprehensive platform insights and performance metrics." })] }), _jsxs("button", { type: "button", className: "flex items-center gap-2 rounded-lg border border-[#D1DCF0] bg-white px-4 py-2 text-sm text-[#0F2240] hover:bg-[#F0F4FA]", children: ["Last 30 Days", _jsx(ChevronDown, { size: 14 })] })] }), _jsx("div", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-4", children: kpis.map((kpi) => (_jsx(StatCard, { title: kpi.title, value: kpi.value, subtitle: kpi.subtitle, trend: kpi.trend, icon: null, loading: loading }, kpi.title))) }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: panelClass, children: [_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "text-lg font-semibold text-[#0F2240]", children: "User Growth" }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "Workers and companies over the last 9 months" })] }), _jsx("div", { className: "h-[280px] w-full", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(LineChart, { data: userGrowthData, margin: { top: 8, right: 16, left: 0, bottom: 0 }, children: [_jsx(CartesianGrid, { stroke: CHART.border, strokeOpacity: 0.9, vertical: false }), _jsx(XAxis, { dataKey: "month", tick: { fill: CHART.muted, fontSize: 12 }, axisLine: { stroke: CHART.border }, tickLine: { stroke: CHART.border } }), _jsx(YAxis, { hide: false, tick: { fill: CHART.muted, fontSize: 12 }, axisLine: { stroke: CHART.border }, tickLine: { stroke: CHART.border } }), _jsx(Tooltip, { contentStyle: tooltipStyle, labelStyle: { color: CHART.muted } }), _jsx(Legend, { wrapperStyle: { color: CHART.muted, fontSize: 12 } }), _jsx(Line, { type: "monotone", dataKey: "workers", name: "Workers", stroke: CHART.workers, strokeWidth: 2, dot: { fill: CHART.workers, r: 3 }, activeDot: { r: 5 } }), _jsx(Line, { type: "monotone", dataKey: "companies", name: "Companies", stroke: CHART.companies, strokeWidth: 2, dot: { fill: CHART.companies, r: 3 }, activeDot: { r: 5 } })] }) }) })] }), _jsxs("div", { className: panelClass, children: [_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "text-lg font-semibold text-[#0F2240]", children: "Job Categories" }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "Top 5 most popular categories" })] }), _jsx("div", { className: "h-[280px] w-full", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: jobCategoryData, layout: "vertical", margin: { top: 8, right: 24, left: 16, bottom: 0 }, children: [_jsx(CartesianGrid, { stroke: CHART.border, strokeOpacity: 0.9, horizontal: false }), _jsx(XAxis, { type: "number", tick: { fill: CHART.muted, fontSize: 12 }, axisLine: { stroke: CHART.border }, tickLine: { stroke: CHART.border } }), _jsx(YAxis, { type: "category", dataKey: "name", width: 100, tick: { fill: CHART.foreground, fontSize: 12 }, axisLine: { stroke: CHART.border }, tickLine: { stroke: CHART.border } }), _jsx(Tooltip, { contentStyle: tooltipStyle, labelStyle: { color: CHART.muted } }), _jsx(Bar, { dataKey: "count", name: "Jobs", fill: CHART.bar, radius: [0, 6, 6, 0] })] }) }) })] })] }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: panelClass, children: [_jsxs("div", { className: "mb-2", children: [_jsx("h3", { className: "text-lg font-semibold text-[#0F2240]", children: "Referral Program" }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "Referral statistics and performance" })] }), _jsxs("div", { children: [_jsxs("div", { className: "flex justify-between border-b border-[#F0F4FA] py-3", children: [_jsx("span", { className: "text-[#6B82A8]", children: "Total Referrals" }), _jsx("span", { className: "font-semibold text-[#0F2240]", children: totalReferrals.toLocaleString() })] }), _jsxs("div", { className: "flex justify-between border-b border-[#F0F4FA] py-3", children: [_jsx("span", { className: "text-[#6B82A8]", children: "Successful Referrals" }), _jsx("span", { className: "font-semibold text-[#0F2240]", children: successfulReferrals.toLocaleString() })] }), _jsxs("div", { className: "flex justify-between border-b border-[#F0F4FA] py-3", children: [_jsx("span", { className: "text-[#6B82A8]", children: "Conversion Rate" }), _jsx("span", { className: "font-semibold text-[#0F2240]", children: conversionRate })] }), _jsxs("div", { className: "flex justify-between py-3", children: [_jsx("span", { className: "text-[#6B82A8]", children: "Total Rewards Paid" }), _jsx("span", { className: "font-semibold text-[#0F2240]", children: formatCurrency(totalRewardsPaid) })] })] })] }), _jsxs("div", { className: panelClass, children: [_jsxs("div", { className: "mb-2", children: [_jsx("h3", { className: "text-lg font-semibold text-[#0F2240]", children: "Platform Performance" }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "Key performance indicators" })] }), _jsx("div", { className: "space-y-3", children: platformRows.map((row) => {
                                    const pct = Math.round((row.value / platformMax) * 100);
                                    return (_jsxs("div", { className: "border-b border-[#F0F4FA] pb-3", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#6B82A8]", children: row.label }), _jsx("span", { className: "font-semibold text-[#0F2240]", children: row.value.toLocaleString() })] }), _jsx("div", { className: "mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0F4FA]", children: _jsx("div", { className: "h-full rounded-full bg-[#1E5FA8]", style: { width: `${pct}%` } }) })] }, row.label));
                                }) })] })] }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: panelClass, children: [_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "text-lg font-semibold text-[#0F2240]", children: "Top Referrers" }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "Users generating the most referrals" })] }), topReferrers.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center gap-2 py-10 text-center", children: [_jsx("div", { className: "rounded-full bg-[#F0F4FA] p-3", children: _jsx(UserCheck, { className: "h-6 w-6 text-[#6B82A8]" }) }), _jsx("p", { className: "font-medium text-[#0F2240]", children: "No referral data yet" }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "Top referrers will appear here once users start sharing." })] })) : (_jsx("div", { className: "space-y-3", children: topReferrers.slice(0, 5).map((r) => (_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-9 w-9 items-center justify-center rounded-full bg-[#E8F0FB] text-sm font-semibold text-[#1E5FA8]", children: initials(r.userName) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-[#0F2240]", children: r.userName }), _jsxs("p", { className: "text-xs text-[#6B82A8]", children: [r.successfulReferrals, "/", r.referralCount, " successful"] })] })] }), _jsx("span", { className: "rounded-full bg-[#E6F4EA] px-2.5 py-1 text-xs font-semibold text-[#1A7F3C]", children: r.referralCount })] }, r.userId))) }))] }), _jsxs("div", { className: panelClass, children: [_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "text-lg font-semibold text-[#0F2240]", children: "Recent Activity" }), _jsx("p", { className: "text-sm text-[#6B82A8]", children: "Latest platform activities" })] }), _jsx("div", { className: "space-y-4", children: activityItems.map((item) => (_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: `h-2 w-2 rounded-full ${item.dot}` }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "text-sm font-medium text-[#0F2240]", children: item.title }), _jsx("p", { className: "text-xs text-[#6B82A8]", children: item.subtitle })] }), _jsx("span", { className: "rounded-full bg-[#F0F4FA] px-2.5 py-1 text-xs text-[#6B82A8]", children: item.time })] }, item.title))) })] })] })] }));
}
