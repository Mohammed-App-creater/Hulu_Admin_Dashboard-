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
import { MoreHorizontal, Eye } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import PaymentModal from '../modal/PaymentModal';
import { Payment } from '@/types';

interface PaymentTableProps {
  payments: Payment[];
  banks: any[];
  plans: any[];
}

export default function PaymentTable({
  payments,
  banks,
  plans,
}: PaymentTableProps) {
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="rounded-md border bg-white shadow-sm p-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Account Name</TableHead>
            <TableHead>Account Number</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Screenshot</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((p, i) => (
            <TableRow key={i} className="hover:bg-gray-50">
              <TableCell>{p.bank?.accountName}</TableCell>
              <TableCell>{p.bank?.accountNo}</TableCell>

              <TableCell>{p.plan?.name}</TableCell>
              <TableCell>${p.amount.toLocaleString()}</TableCell>
              <TableCell>
                {p.user?.role.charAt(0).toLocaleUpperCase()}
                {p.user?.role.slice(1).toLocaleLowerCase()}
              </TableCell>
              <TableCell>{p.referenceNo}</TableCell>
              <TableCell>
                {p.screenshot ? (
                  <img
                    src={p.screenshot}
                    alt="Screenshot"
                    className="h-10 w-10 object-cover rounded cursor-pointer hover:scale-110 transition-transform"
                    onClick={() => {
                      setSelectedPayment(p);
                      setModalOpen(true);
                    }}
                  />
                ) : (
                  'N/A'
                )}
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
                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedPayment(p);
                        setModalOpen(true);
                      }}
                    >
                      <Eye className="mr-2 h-4 w-4" /> View
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* payment detail */}
    </div>
  );
}
