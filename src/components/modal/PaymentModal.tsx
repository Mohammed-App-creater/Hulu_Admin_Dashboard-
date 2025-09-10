import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PaymentForm } from '@/types';

interface CreatePaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: PaymentForm) => void;
}

export default function CreatePaymentModal({
  visible,
  onClose,
  onSubmit,
}: CreatePaymentModalProps) {
  const [form, setForm] = useState<PaymentForm>({
    bankId: '',
    planId: '',
    amount: 0,
    referenceNo: '',
    screenshot: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'amount' ? Number(value) : value,
    }));
  };

  const handleSubmit = () => {
    onSubmit(form);
    onClose();
    setForm({
      bankId: '',
      planId: '',
      amount: 0,
      referenceNo: '',
      screenshot: '',
    });
  };

  return (
    <Dialog open={visible} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Payment</DialogTitle>
          <DialogDescription>
            Fill in the details to create a new payment.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-1">
            <Label htmlFor="bankId">Bank ID</Label>
            <Input
              id="bankId"
              name="bankId"
              value={form.bankId}
              onChange={handleChange}
              placeholder="Enter Bank ID"
            />
          </div>

          <div className="grid gap-1">
            <Label htmlFor="planId">Plan ID</Label>
            <Input
              id="planId"
              name="planId"
              value={form.planId}
              onChange={handleChange}
              placeholder="Enter Plan ID"
            />
          </div>

          <div className="grid gap-1">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              value={form.amount}
              onChange={handleChange}
              placeholder="Enter Amount"
            />
          </div>

          <div className="grid gap-1">
            <Label htmlFor="referenceNo">Reference Number</Label>
            <Input
              id="referenceNo"
              name="referenceNo"
              value={form.referenceNo}
              onChange={handleChange}
              placeholder="Enter Reference No"
            />
          </div>

          <div className="grid gap-1">
            <Label htmlFor="screenshot">Screenshot URL</Label>
            <Input
              id="screenshot"
              name="screenshot"
              value={form.screenshot}
              onChange={handleChange}
              placeholder="Enter Screenshot URL"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Create Payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
