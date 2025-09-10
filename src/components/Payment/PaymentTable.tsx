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

export interface Payment {
  bankId: string;
  planId: string;
  amount: number;
  referenceNo: string;
  screenshot: string;
}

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

  const getBankName = (id: string) =>
    banks.find((b) => b.id === id)?.name || 'N/A';
  const getPlanName = (id: string) =>
    plans.find((p) => p.id === id)?.name || 'N/A';

  return (
    <div className="rounded-md border bg-white shadow-sm p-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Bank</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Screenshot</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((p, i) => (
            <TableRow key={i} className="hover:bg-gray-50">
              <TableCell>{getBankName(p.bankId)}</TableCell>
              <TableCell>{getPlanName(p.planId)}</TableCell>
              <TableCell>${p.amount.toLocaleString()}</TableCell>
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

      {modalOpen && selectedPayment && (
        <PaymentModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          payment={selectedPayment}
          bankName={getBankName(selectedPayment.bankId)}
          planName={getPlanName(selectedPayment.planId)}
        />
      )}
    </div>
  );
}
