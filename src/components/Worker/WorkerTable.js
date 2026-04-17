import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MoreHorizontal, Eye, Edit, Briefcase, } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { useAdminStore } from '../../stores/adminStore';
import { useState } from 'react';
import RegisterWorkerDialog from '../modal/WorkerModal';
import { useUpdateWorkerProfile } from '@/hooks/useApi';
export function WorkerTable({ workers, isLoading, selectedWorkers, onSelectWorker, onSelectAll, }) {
    const { setSelectedWorker } = useAdminStore();
    const [open, setOpen] = useState(false);
    const [editingWorker, setEditingWorker] = useState(null);
    const { mutate: editWorkerDetail, isSuccess } = useUpdateWorkerProfile();
    console.log('worker inside worker table', workers);
    const handleEdit = (worker) => {
        setEditingWorker(worker);
        setOpen(true);
    };
    const handleEditClose = () => {
        setOpen(false);
        setEditingWorker(null);
    };
    const handleEditSubmit = (data) => {
        // submit logic here
        editWorkerDetail(data);
        if (isSuccess) {
            setOpen(false);
            setEditingWorker(null);
        }
    };
    // handle reject and approval
    // const handleStatusToggle = async (worker: WorkerEntity) => {
    //   const newStatus =
    //     worker.status.toLocaleLowerCase() === 'active' ? 'inactive' : 'active';
    //   try {
    //     if (newStatus === 'active') {
    //       const res = await activate.mutateAsync({
    //         id: worker.id,
    //       });
    //       // console.log('Activate response:', res);
    //     } else {
    //       const res = await deactivate.mutateAsync({
    //         id: worker.id,
    //       });
    //       // console.log('Deactivate response:', res);
    //     }
    //     toast('Status Updated', {
    //       description: `worker status changed to ${newStatus}.`,
    //     });
    //   } catch (error) {
    //     toast('Error', {
    //       description: 'Failed to update worker status. Please try again.',
    //     });
    //   }
    // };
    const getSkillBadges = (skills) => {
        const topSkills = skills.slice(0, 3);
        return (_jsxs("div", { className: "flex flex-wrap gap-1", children: [topSkills.map((skill, index) => (_jsx(Badge, { variant: "secondary", className: "text-xs", children: skill }, index))), skills.length > 3 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", skills.length - 3] }))] }));
    };
    if (isLoading) {
        return (_jsx("div", { className: "rounded-md border p-4 text-center", children: "Loading workers..." }));
    }
    return (_jsxs("div", { className: "rounded-md border ", children: [_jsxs(Table, { children: [_jsx(TableHeader, { children: _jsxs(TableRow, { children: [_jsx(TableHead, { className: "w-12", children: _jsx(Checkbox, { checked: selectedWorkers.length === workers.length &&
                                            workers.length > 0
                                            ? true
                                            : selectedWorkers.length > 0 &&
                                                selectedWorkers.length < workers.length
                                                ? 'indeterminate'
                                                : false, onCheckedChange: onSelectAll }) }), _jsx(TableHead, { children: "Worker" }), _jsx(TableHead, { children: "Professional Role" }), _jsx(TableHead, { children: "Skills" }), _jsx(TableHead, { children: "Experience" }), _jsx(TableHead, { children: "Availability" }), _jsx(TableHead, { className: "w-12" })] }) }), _jsx(TableBody, { children: workers.map((worker) => {
                            return (_jsxs(TableRow, { className: "cursor-pointer", onClick: () => setSelectedWorker(worker), children: [_jsx(TableCell, { onClick: (e) => e.stopPropagation(), children: _jsx(Checkbox, { checked: selectedWorkers.includes(worker.id), onCheckedChange: () => onSelectWorker(worker.id) }) }), _jsx(TableCell, { children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs(Avatar, { children: [_jsx(AvatarImage, { src: worker.profilePhoto || '' }), _jsx(AvatarFallback, { children: worker.user.fullName?.charAt(0).toLocaleUpperCase() })] }), _jsx("div", { children: _jsx("div", { className: "font-medium", children: worker.user.fullName }) })] }) }), _jsx(TableCell, { children: worker.professionalRole }), _jsx(TableCell, { children: getSkillBadges(worker.skills) }), _jsx(TableCell, { children: _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(Briefcase, { className: "h-4 w-4 text-muted-foreground" }), _jsx("span", { children: worker.experience })] }) }), _jsx(TableCell, { children: worker.availability?.days ? (_jsxs("div", { className: "flex flex-col space-y-1 text-xs", children: [_jsxs("span", { children: [_jsx("strong", { children: "Days:" }), ' ', Array.isArray(worker.availability.days)
                                                            ? worker.availability.days.join(', ') // array of strings
                                                            : typeof worker.availability.days === 'object'
                                                                ? Object.entries(worker.availability.days)
                                                                    .filter(([_, available]) => available) // only true days
                                                                    .map(([day]) => day.charAt(0).toUpperCase() + day.slice(1))
                                                                    .join(', ')
                                                                : String(worker.availability.days), ' '] }), _jsxs("span", { children: [_jsx("strong", { children: "Hours:" }), ' ', Array.isArray(worker.availability.time) &&
                                                            worker.availability.time.length > 0
                                                            ? worker.availability.time.join(', ')
                                                            : 'N/A'] })] })) : (_jsx("span", { className: "text-muted-foreground", children: "Unavailable" })) }), _jsx(TableCell, { onClick: (e) => e.stopPropagation(), children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", children: [_jsx(DropdownMenuLabel, { children: "Actions" }), _jsxs(DropdownMenuItem, { onClick: () => setSelectedWorker(worker), children: [_jsx(Eye, { className: "mr-2 h-4 w-4" }), "View Details"] }), _jsxs(DropdownMenuItem, { onClick: () => {
                                                                handleEdit(worker);
                                                                console.log('woker id in edit', worker);
                                                            }, children: [_jsx(Edit, { className: "mr-2 h-4 w-4" }), "Edit Profile"] }), _jsx(DropdownMenuSeparator, {}), _jsx(DropdownMenuItem
                                                        // onClick={() => handleStatusToggle(worker)}
                                                        , {})] })] }) })] }, worker.id));
                        }) })] }), editingWorker && (_jsx(RegisterWorkerDialog, { open: open, onOpenChange: handleEditClose, onSubmit: handleEditSubmit, isSubmitting: false, workerId: editingWorker.userId }))] }));
}
