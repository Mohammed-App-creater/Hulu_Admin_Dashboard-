import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { format } from 'date-fns';
import { Mail, Phone, Calendar, Copy } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, } from '@/components/ui/sheet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useState } from 'react';
export function JobDetails({ job, open, onClose }) {
    const [showPortfolio, setShowPortfolio] = useState(false);
    if (!job)
        return null;
    const application = job.applications[0]; // assuming showing first applicant
    if (!application)
        return (_jsx("div", { className: "p-6 text-center text-muted-foreground", children: "No applications found" }));
    const worker = application.worker;
    const user = job.company.user;
    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text);
        toast('Copied', { description: `${label} copied to clipboard.` });
    };
    const getInitials = (name) => name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase();
    return (_jsxs(_Fragment, { children: [_jsx(Sheet, { open: open, onOpenChange: onClose, children: _jsxs(SheetContent, { className: "w-[600px] sm:max-w-[600px] overflow-y-auto pb-10", children: [_jsx(SheetHeader, { className: "mb-6", children: _jsx(SheetTitle, { className: "text-2xl font-bold", children: "Job Details" }) }), _jsxs("div", { className: "space-y-6", children: [_jsx(Card, { className: "border rounded-lg shadow-sm", children: _jsx(CardHeader, { className: "p-6", children: _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs(Avatar, { className: "h-14 w-14 ring-2 ring-muted", children: [_jsx(AvatarImage, { src: worker.profilePhoto || '/placeholder.svg' }), _jsx(AvatarFallback, { className: "text-lg font-medium", children: getInitials(user.fullName || 'NA') })] }), _jsxs("div", { className: "flex-1 space-y-1", children: [_jsx(CardTitle, { className: "text-xl font-semibold", children: user.fullName }), _jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [_jsx(Mail, { className: "h-4 w-4" }), _jsx("span", { children: user.email }), _jsx(Button, { variant: "ghost", size: "icon", className: "h-6 w-6 hover:bg-muted rounded-full", onClick: () => copyToClipboard(user.email, 'Email'), children: _jsx(Copy, { className: "h-3 w-3" }) })] }), user.phone && (_jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [_jsx(Phone, { className: "h-4 w-4" }), _jsx("span", { children: user.phone }), _jsx(Button, { variant: "ghost", size: "icon", className: "h-6 w-6 hover:bg-muted rounded-full", onClick: () => copyToClipboard(user.phone, 'Phone'), children: _jsx(Copy, { className: "h-3 w-3" }) })] }))] }), _jsx("div", { className: "flex flex-col gap-2", children: worker.badges.map((badge, idx) => (_jsx(Badge, { className: "px-3 py-1 rounded-full", children: badge }, idx))) })] }) }) }), _jsxs(Card, { className: "border rounded-lg shadow-sm", children: [_jsx(CardHeader, { className: "p-6", children: _jsx(CardTitle, { className: "text-xl font-semibold", children: "Assignment Information" }) }), _jsxs(CardContent, { className: "p-6 space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Assignment Status" }), _jsx(Badge, { variant: application.acceptedAssignment.toLowerCase() ===
                                                                        'approved'
                                                                        ? 'default'
                                                                        : 'outline', className: "mt-1 px-3 py-1 rounded-full", children: application.acceptedAssignment })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Admin Approval" }), _jsx(Badge, { variant: application.adminApproved.toLowerCase() === 'approved'
                                                                        ? 'default'
                                                                        : 'outline', className: "mt-1 px-3 py-1 rounded-full", children: application.adminApproved })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm", children: [_jsx(Calendar, { className: "h-4 w-4 text-muted-foreground" }), _jsx("span", { children: format(new Date(application.appliedAt), 'MMM dd, yyyy HH:mm') })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("code", { className: "text-sm bg-muted px-3 py-1 rounded-full font-mono", children: job.id }), _jsx(Button, { variant: "ghost", size: "icon", className: "h-6 w-6 hover:bg-muted rounded-full", onClick: () => copyToClipboard(job.id, 'Job ID'), children: _jsx(Copy, { className: "h-3 w-3" }) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Work Type" }), _jsx("div", { className: "flex flex-wrap gap-2 mt-1", children: job.applications
                                                                .flatMap((app) => app.worker?.workTypes || [])
                                                                .map((wt, idx) => (_jsx(Badge, { className: "px-3 py-1 rounded-full", children: wt.workType?.name || 'N/A' }, idx))) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Skills" }), _jsx("div", { className: "flex flex-wrap gap-2 mt-1", children: worker.skills.map((skill, idx) => (_jsx(Badge, { variant: "outline", className: "px-3 py-1 rounded-full", children: skill }, idx))) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Experience" }), _jsx("p", { className: "text-sm mt-1", children: worker.experience })] })] })] }), worker.portfolio.length > 0 && (_jsx("div", { className: "flex gap-2 pt-4", children: _jsx(Button, { variant: "outline", className: "flex-1 rounded-full px-4 py-2 hover:bg-muted transition", onClick: () => setShowPortfolio(true), children: "View Portfolio" }) }))] })] }) }), worker.portfolio.length > 0 && (_jsx(Dialog, { open: showPortfolio, onOpenChange: setShowPortfolio, children: _jsxs(DialogContent, { className: "max-w-2xl", children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: "Portfolio" }) }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: worker.portfolio.map((url, idx) => (_jsx("div", { className: "relative group", children: _jsx("img", { src: url, alt: `Portfolio ${idx + 1}`, className: "w-full h-40 object-cover rounded-lg transition-transform group-hover:scale-105" }) }, idx))) })] }) }))] }));
}
