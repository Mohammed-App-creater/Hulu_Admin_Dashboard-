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

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'MONTHLY' | 'YEARLY';
  features: string[];
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

interface PlanTableProps {
  plans: Plan[];
}

export default function PlanTable({ plans }: PlanTableProps) {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleEdit = (plan: Plan) => {
    setSelectedPlan(plan);
    setModalOpen(true);
  };

  const handleDelete = (plan: Plan) => console.log('Delete', plan);

  return (
    <div className="rounded-md border bg-white shadow-sm p-4">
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
          {plans.map((plan) => (
            <TableRow key={plan.id} className="hover:bg-gray-50">
              <TableCell>{plan.name}</TableCell>
              <TableCell>{plan.description}</TableCell>
              <TableCell>${plan.price.toLocaleString()}</TableCell>
              <TableCell>{plan.interval}</TableCell>
              <TableCell className="flex gap-1 flex-wrap">
                {plan.features.map((f, i) => (
                  <Badge key={i} variant="outline">
                    {f}
                  </Badge>
                ))}
              </TableCell>
              <TableCell>
                <Badge
                  variant={plan.status === 'ACTIVE' ? 'default' : 'destructive'}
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
                    <DropdownMenuItem onClick={() => handleDelete(plan)}>
                      <Trash className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {modalOpen && selectedPlan !== null && (
        <PlanModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          initialData={selectedPlan}
          onSubmit={(data) => {
            console.log('Submit Plan', data);
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
