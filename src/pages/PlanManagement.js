import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, } from '@/components/ui/card';
import PlanTable from '../components/Plan/PlanTable';
import PlanModal from '../components/modal/PlanModal';
import { useCreatePlan, usePlans } from '@/hooks/useApi';
export function PlanManagement() {
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedPlans, setSelectedPlans] = useState([]);
    const { data: planData } = usePlans();
    const { mutateAsync: CreatePlan } = useCreatePlan();
    const plans = useMemo(() => Array.isArray(planData)
        ? planData
        : planData?.data?.items ??
            planData?.items ??
            planData?.data ??
            planData?.plans ??
            [], [planData]);
    const handleAddPlan = () => {
        setSelectedPlan(null);
        setModalOpen(true);
    };
    const handleBulkDelete = () => {
        console.log('Bulk delete plans:', selectedPlans);
        setSelectedPlans([]);
    };
    const handleCreatePlan = (data) => {
        CreatePlan(data);
        setModalOpen(false);
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold tracking-tight", children: "Subscription Plans" }), _jsx("p", { className: "text-muted-foreground", children: "Manage company subscription plans." })] }), _jsxs(Button, { onClick: handleAddPlan, children: [_jsx(Plus, { className: "h-4 w-4 mr-2" }), " Add Plan"] })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsx(CardDescription, { children: selectedPlans.length > 0
                                        ? `${selectedPlans.length} plan(s) selected`
                                        : 'Manage all plans' }), selectedPlans.length > 0 && (_jsxs(Button, { variant: "destructive", size: "sm", onClick: handleBulkDelete, children: [_jsx(Trash2, { className: "h-4 w-4 mr-2" }), " Delete Selected"] }))] }) }), _jsx(CardContent, { children: _jsx(PlanTable, { plans: plans }) })] }), modalOpen && (_jsx(PlanModal, { visible: modalOpen, onClose: () => setModalOpen(false), onSubmit: handleCreatePlan, initialData: selectedPlan || undefined }))] }));
}
