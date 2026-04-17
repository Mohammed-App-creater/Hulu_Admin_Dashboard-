import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import PlanTable from '../components/Plan/PlanTable';
import PlanModal from '../components/modal/PlanModal';
import { useCreatePlan, usePlans } from '@/hooks/useApi';
import { Plan, PlanForm } from '@/types';

export function PlanManagement() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlans, setSelectedPlans] = useState<string[]>([]);

  const { data: planData } = usePlans();

  const { mutateAsync: CreatePlan } = useCreatePlan();

  const plans: Plan[] = useMemo(
    () =>
      Array.isArray(planData)
        ? planData
        : (planData as any)?.data?.items ??
          (planData as any)?.items ??
          (planData as any)?.data ??
          (planData as any)?.plans ??
          [],
    [planData]
  );

  const handleAddPlan = () => {
    setSelectedPlan(null);
    setModalOpen(true);
  };

  const handleBulkDelete = () => {
    console.log('Bulk delete plans:', selectedPlans);
    setSelectedPlans([]);
  };

  const handleCreatePlan = (data: PlanForm) => {
    CreatePlan(data);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Subscription Plans
          </h1>
          <p className="text-muted-foreground">
            Manage company subscription plans.
          </p>
        </div>
        <Button onClick={handleAddPlan}>
          <Plus className="h-4 w-4 mr-2" /> Add Plan
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardDescription>
              {selectedPlans.length > 0
                ? `${selectedPlans.length} plan(s) selected`
                : 'Manage all plans'}
            </CardDescription>
            {selectedPlans.length > 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" /> Delete Selected
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <PlanTable plans={plans} />
        </CardContent>
      </Card>

      {modalOpen && (
        <PlanModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleCreatePlan}
          initialData={selectedPlan || undefined}
        />
      )}
    </div>
  );
}
