import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
function kpiDisplay(value, loading) {
    if (loading)
        return '---';
    if (typeof value === 'string' || typeof value === 'number')
        return value;
    return '—';
}
const StatCard = ({ title, icon, value, subtitle, trend, loading = false, className, }) => {
    return (_jsxs(Card, { className: cn('transition-colors hover:bg-[var(--bg-card-alt)]/80', className), children: [_jsxs(CardHeader, { className: "flex flex-row items-center justify-between space-y-0 pb-2", children: [_jsx(CardTitle, { className: "text-sm font-medium text-muted-foreground", children: title }), _jsx("div", { className: "text-muted-foreground", children: icon })] }), _jsxs(CardContent, { children: [_jsxs("div", { className: "flex items-baseline justify-between gap-2", children: [_jsx("div", { className: "text-2xl font-bold text-foreground", children: kpiDisplay(value, loading) }), trend && !loading && (_jsx("span", { className: "shrink-0 rounded-md border border-emerald-200 bg-[#E6F4EA] px-2 py-0.5 text-xs font-semibold text-[#1A7F3C]", children: trend }))] }), subtitle && (_jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: loading ? '--' : subtitle }))] })] }));
};
export default StatCard;
