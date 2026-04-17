import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Edit, Trash } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import PlanModal from '../modal/PlanModal';
import { Plan, PlanForm } from '@/types';
import { useDeletePlan, useUpdatePlan } from '@/hooks/useApi';
import { Dialog, DialogContent, DialogHeader } from '../ui/dialog';
import { DialogTitle } from '@radix-ui/react-dialog';

interface PlanTableProps {
  plans: Plan[];
}

interface FeatureModalProps {
  open: boolean;
  onOpenChange: () => void;
  features: string[];
}

export default function PlanTable({ plans }: PlanTableProps) {
  const safePlans = Array.isArray(plans) ? plans : [];
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [featuresOnModal, setFeaturesOnModal] = useState<string[]>([]);

  const { mutateAsync: EditPlan } = useUpdatePlan();

  const { mutateAsync: DeletePlan } = useDeletePlan();

  const handleEdit = (plan: Plan) => {
    setSelectedPlan(plan);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    console.log('delete id', id);
    DeletePlan(id);
  };

  const handleEditPlan = async (data: PlanForm, id?: string) => {
    console.log('update plan data', data);
    if (id) {
      await EditPlan({ id, data });
    }
    setModalOpen(false);
  };

  const getFeaturesBadges = (skills: string[]) => {
    const topSkills = skills.slice(0, 2);
    return (
      <div className="flex flex-wrap gap-1">
        {topSkills.map((skill, index) => (
          <Badge key={index} variant="outline" className="text-xs">
            {skill}
          </Badge>
        ))}
        {skills.length > 2 && (
          <Badge variant="secondary" className="text-xs">
            +{skills.length - 2}
          </Badge>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-md border bg-card shadow-sm p-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Interval</TableHead>
            <TableHead>Features</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {safePlans.length > 0 ? (
            safePlans.map((plan) => (
              <TableRow key={plan.id} className="hover:bg-accent">
                <TableCell>{plan.name}</TableCell>
                <TableCell>{plan.description}</TableCell>
                <TableCell>${plan.price.toLocaleString()}</TableCell>
                <TableCell>{plan.interval}</TableCell>
                <TableCell
                  onClick={() => {
                    setOpen(true);
                    setFeaturesOnModal(plan.features);
                  }}
                >
                  {getFeaturesBadges(plan.features)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      plan.status === 'ACTIVE' ? 'default' : 'destructive'
                    }
                  >
                    {plan.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleEdit(plan)}>
                        <Edit className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(plan.id)}>
                        <Trash className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {modalOpen && selectedPlan !== null && (
        <PlanModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          initialData={selectedPlan}
          onSubmit={handleEditPlan}
        />
      )}

      <FeaturesModal
        open={open}
        onOpenChange={() => setOpen(false)}
        features={featuresOnModal}
      />
    </div>
  );
}

const FeaturesModal = ({ open, onOpenChange, features }: FeatureModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Features</DialogTitle>
        </DialogHeader>

        <ul className="list-disc pl-6 space-y-2">
          {features.map((feature, index) => (
            <li key={index} className="text-sm text-gray-700">
              {feature}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
};
