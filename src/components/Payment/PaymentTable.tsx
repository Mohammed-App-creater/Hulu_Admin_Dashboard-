import { useState, type ChangeEvent } from 'react';
import { format } from 'date-fns';
import { MoreHorizontal, UserCheck, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Payment } from '@/types';
import { useApprovePayment, useRejectPayment } from '@/hooks/useApi';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface PaymentTableProps {
  payments: Payment[];
  rowStartIndex?: number;
}

export default function PaymentTable({ payments, rowStartIndex = 0 }: PaymentTableProps) {
  const safePayments = Array.isArray(payments) ? payments : [];
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState({ reason: '' });
  const [openRejectModal, setOpenRejectModal] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState('');

  const { mutateAsync: approvePayment } = useApprovePayment();
  const { mutateAsync: rejectPayment } = useRejectPayment();

  const handleReject = () => {
    rejectPayment({ id: selectedPaymentId, rejectionReason });
    setOpenRejectModal(false);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[#D1DCF0] bg-[#F7F9FC]">
            {[
              'RECEIPT',
              'ACCOUNT',
              'PLAN',
              'AMOUNT',
              'ROLE',
              'REFERENCE',
              'SCREENSHOT',
              'ACTION',
            ].map((header) => (
              <th
                key={header}
                className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {safePayments.length > 0 ? (
            safePayments.map((payment, index) => {
              const role = String(payment.user?.role || '').toUpperCase();
              const roleTone =
                role === 'WORKER'
                  ? 'bg-[#FEF9E7] text-[#B7770D]'
                  : 'bg-[#E8F0FB] text-[#1E5FA8]';
              const receiptNo = getReceiptNo(payment.id, rowStartIndex + index);
              const createdAt = formatDate(payment.createdAt);
              const accountName = payment.bank?.accountName || '—';
              const accountNo = maskAccount(payment.bank?.accountNo || '');
              const reference = payment.referenceNo || '—';

              return (
                <tr
                  key={payment.id || `${receiptNo}-${index}`}
                  className="border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]"
                >
                  <td className="px-6 py-4">
                    <p className="font-mono text-sm font-semibold text-[#1E5FA8]">
                      {receiptNo}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B82A8]">{createdAt}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-[#0F2240]">{accountName}</p>
                    <p className="mt-0.5 font-mono text-xs text-[#6B82A8]">{accountNo}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full bg-[#E8F0FB] px-2.5 py-1 text-xs text-[#1E5FA8]">
                      {payment.plan?.name || '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-base font-bold text-[#1A7F3C]">
                    ${Number(payment.amount || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${roleTone}`}
                    >
                      {role === 'WORKER' ? 'Worker' : 'Company'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm text-[#6B82A8]">{reference}</td>
                  <td className="px-6 py-4">
                    {payment.screenshot ? (
                      <button
                        type="button"
                        className="text-sm text-[#1E5FA8] underline-offset-2 hover:underline"
                        onClick={() => {
                          setSelectedPayment(payment);
                          setModalOpen(true);
                        }}
                      >
                        View
                      </button>
                    ) : (
                      <span className="text-sm text-[#6B82A8]">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-[#6B82A8] hover:bg-[#F0F4FA] hover:text-[#1E5FA8]"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => approvePayment({ id: payment.id })}>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Approve User
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedPaymentId(payment.id);
                            setOpenRejectModal(true);
                          }}
                        >
                          <UserX className="mr-2 h-4 w-4" />
                          Reject User
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={8} className="px-6 py-8 text-center text-[#6B82A8]">
                No payment receipts found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <Dialog open={openRejectModal} onOpenChange={() => setOpenRejectModal(false)}>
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
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setRejectionReason((prev) => ({
                    ...prev,
                    reason: event.target.value,
                  }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenRejectModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleReject}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modalOpen} onOpenChange={() => setModalOpen(false)}>
        <DialogContent className="p-4 sm:max-w-md">
          {selectedPayment?.screenshot && (
            <img
              src={selectedPayment.screenshot}
              alt="Payment Screenshot"
              className="mt-2 w-full max-h-[400px] rounded-md object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function getReceiptNo(id: string, index: number): string {
  const seed = id || String(index);
  const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const code = String((hash * 131) % 100000).padStart(5, '0');
  return `#RCP-${code}`;
}

function formatDate(value?: string): string {
  if (!value) return '—';
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return '—';
  return format(parsedDate, 'MMM dd, yyyy');
}

function maskAccount(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '•••• ••••';
  const last4 = digits.slice(-4).padStart(4, '•');
  return `•••• ${last4}`;
}
