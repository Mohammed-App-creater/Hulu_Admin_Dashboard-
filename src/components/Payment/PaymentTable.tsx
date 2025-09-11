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
import { MoreHorizontal, Eye, X, UserCheck, UserX } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Payment } from '@/types';
import { DropdownMenuSeparator } from '@radix-ui/react-dropdown-menu';
import { useApprovePayment, useRejectPayment } from '@/hooks/useApi';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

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
  const [rejectionReason, setRejectionReason] = useState({
    reason: '',
  });
  const [open, setOpen] = useState(false);
  const [id, setId] = useState('');

  const { mutateAsync: ApprovePayment } = useApprovePayment();
  const { mutateAsync: RejectPayment } = useRejectPayment();

  const handleReject = () => {
    RejectPayment({ id, rejectionReason });
    setOpen(false);
  };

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
          {payments.length > 0 ? (
            payments.map((p, i) => (
              <TableRow key={i} className="hover:bg-gray-50">
                <TableCell>{p.bank?.accountName}</TableCell>
                <TableCell>{p.bank?.accountNo}</TableCell>
                <TableCell>{p.plan?.name}</TableCell>
                <TableCell>${p.amount.toLocaleString()}</TableCell>
                <TableCell>
                  {p.user?.role.charAt(0).toUpperCase()}
                  {p.user?.role.slice(1).toLowerCase()}
                </TableCell>
                <TableCell>{p.referenceNo}</TableCell>
                <TableCell>
                  {p.screenshot ? (
                    <span
                      className="text-blue-600 underline cursor-pointer"
                      onClick={() => {
                        setSelectedPayment(p);
                        setModalOpen(true);
                      }}
                    >
                      View Screenshot
                    </span>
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
                      <>
                        <DropdownMenuItem
                          onClick={() => {
                            setId(p.id);
                            ApprovePayment({ id });
                          }}
                        >
                          <UserCheck className="mr-2 h-4 w-4" />
                          Approve User
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setId(p.id);
                            setOpen(true);
                          }}
                        >
                          <UserX className="mr-2 h-4 w-4" />
                          Reject User
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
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
              <TableCell className="pl-5">--</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* rejection reason */}
      <Dialog open={open} onOpenChange={() => setOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Item</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this item.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-1">
              <Label htmlFor="reason">Reason</Label>
              <Input
                id="reason"
                name="reason"
                placeholder="Enter reject reason"
                value={rejectionReason.reason}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setRejectionReason((prev) => ({
                    ...prev,
                    reason: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleReject}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Screenshot Modal */}
      <Dialog open={modalOpen} onOpenChange={() => setModalOpen(false)}>
        <DialogContent className="sm:max-w-md p-4">
          {/* <DialogHeader className="flex justify-between items-center">
            <DialogTitle>Payment Screenshot</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setModalOpen(false)}
            >
              <X />
            </Button>
          </DialogHeader> */}
          {selectedPayment?.screenshot && (
            <img
              src={selectedPayment.screenshot}
              alt="Payment Screenshot"
              className="w-full max-h-[400px] object-contain rounded-md mt-2"
            />
          )}
          {/* <DialogFooter>
            <Button onClick={() => setModalOpen(false)}>Close</Button>
          </DialogFooter> */}
        </DialogContent>
      </Dialog>
    </div>
  );
}
