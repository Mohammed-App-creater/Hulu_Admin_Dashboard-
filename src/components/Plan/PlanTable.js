import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Edit, Trash } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import PlanModal from '../modal/PlanModal';
import { useDeletePlan, useUpdatePlan } from '@/hooks/useApi';
import { Dialog, DialogContent, DialogHeader } from '../ui/dialog';
import { DialogTitle } from '@radix-ui/react-dialog';
export default function PlanTable({ plans }) {
    const safePlans = Array.isArray(plans) ? plans : [];
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [open, setOpen] = useState(false);
    const [featuresOnModal, setFeaturesOnModal] = useState([]);
    const { mutateAsync: EditPlan } = useUpdatePlan();
    const { mutateAsync: DeletePlan } = useDeletePlan();
    const handleEdit = (plan) => {
        setSelectedPlan(plan);
        setModalOpen(true);
    };
    const handleDelete = (id) => {
        console.log('delete id', id);
        DeletePlan(id);
    };
    const handleEditPlan = async (data, id) => {
        console.log('update plan data', data);
        if (id) {
            await EditPlan({ id, data });
        }
        setModalOpen(false);
    };
    const getFeaturesBadges = (skills) => {
        const topSkills = skills.slice(0, 2);
        return (_jsxs("div", { className: "flex flex-wrap gap-1", children: [topSkills.map((skill, index) => (_jsx(Badge, { variant: "outline", className: "text-xs", children: skill }, index))), skills.length > 2 && (_jsxs(Badge, { variant: "secondary", className: "text-xs", children: ["+", skills.length - 2] }))] }));
    };
    return (_jsxs("div", { className: "rounded-md border bg-card shadow-sm p-4", children: [_jsxs(Table, { children: [_jsx(TableHeader, { children: _jsxs(TableRow, { children: [_jsx(TableHead, { children: "Name" }), _jsx(TableHead, { children: "Description" }), _jsx(TableHead, { children: "Price" }), _jsx(TableHead, { children: "Interval" }), _jsx(TableHead, { children: "Features" }), _jsx(TableHead, { children: "Status" }), _jsx(TableHead, { className: "w-12" })] }) }), _jsx(TableBody, { children: safePlans.length > 0 ? (safePlans.map((plan) => (_jsxs(TableRow, { className: "hover:bg-accent", children: [_jsx(TableCell, { children: plan.name }), _jsx(TableCell, { children: plan.description }), _jsxs(TableCell, { children: ["$", plan.price.toLocaleString()] }), _jsx(TableCell, { children: plan.interval }), _jsx(TableCell, { onClick: () => {
                                        setOpen(true);
                                        setFeaturesOnModal(plan.features);
                                    }, children: getFeaturesBadges(plan.features) }), _jsx(TableCell, { children: _jsx(Badge, { variant: plan.status === 'ACTIVE' ? 'default' : 'destructive', children: plan.status }) }), _jsx(TableCell, { children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "icon", children: _jsx(MoreHorizontal, { className: "h-4 w-4" }) }) }), _jsxs(DropdownMenuContent, { align: "end", children: [_jsx(DropdownMenuLabel, { children: "Actions" }), _jsxs(DropdownMenuItem, { onClick: () => handleEdit(plan), children: [_jsx(Edit, { className: "mr-2 h-4 w-4" }), " Edit"] }), _jsxs(DropdownMenuItem, { onClick: () => handleDelete(plan.id), children: [_jsx(Trash, { className: "mr-2 h-4 w-4" }), " Delete"] })] })] }) })] }, plan.id)))) : (_jsxs(TableRow, { children: [_jsx(TableCell, { className: "pl-5", children: "--" }), _jsx(TableCell, { className: "pl-5", children: "--" }), _jsx(TableCell, { className: "pl-5", children: "--" }), _jsx(TableCell, { className: "pl-5", children: "--" }), _jsx(TableCell, { className: "pl-5", children: "--" }), _jsx(TableCell, { className: "pl-5", children: "--" })] })) })] }), modalOpen && selectedPlan !== null && (_jsx(PlanModal, { visible: modalOpen, onClose: () => setModalOpen(false), initialData: selectedPlan, onSubmit: handleEditPlan })), _jsx(FeaturesModal, { open: open, onOpenChange: () => setOpen(false), features: featuresOnModal })] }));
}
const FeaturesModal = ({ open, onOpenChange, features }) => {
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { className: "max-w-md", children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: "Features" }) }), _jsx("ul", { className: "list-disc pl-6 space-y-2", children: features.map((feature, index) => (_jsx("li", { className: "text-sm text-gray-700", children: feature }, index))) })] }) }));
};
