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
import { toast } from 'sonner';
import { getToken } from '@/lib/Token';
import { FileUpload } from './companyModal';

interface CreatePaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: PaymentForm) => void;
}

const API_BASE = import.meta.env.VITE_API_URL as string;
const token = getToken();

export default function PaymentModal({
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
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'amount' ? Number(value) : value,
    }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);

    try {
      setUploading(true);
      setProgress(0);

      const formData = new FormData();
      formData.append('file', selected);

      const res = await fetch(`${API_BASE}/api/storage/payment-receipt`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        toast.error(errorData.message || 'Screenshot upload failed');
        return;
      }

      const result = await res.json();
      setForm((prev) => ({ ...prev, screenshot: result.url }));
      toast.success('Screenshot uploaded successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      setProgress(100);
    }
  };

  const handleSubmit = () => {
    if (!form.screenshot) {
      toast.error('Please upload a screenshot before submitting');
      return;
    }

    console.log('payment upload payload in the component', form);

    onSubmit(form);
    onClose();
    setForm({
      bankId: '',
      planId: '',
      amount: 0,
      referenceNo: '',
      screenshot: '',
    });
    setFile(null);
    setProgress(0);
  };

  return (
    <Dialog open={visible} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[98vh] overflow-auto">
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
            <FileUpload
              label="Payment Screenshot"
              name="screenshot"
              onChange={handleFileChange}
              file={file}
              multiple={false}
              progress={progress}
            />

            {form.screenshot && (
              <img
                src={form.screenshot}
                alt="Uploaded screenshot"
                className="mt-2 rounded-md max-h-40 object-contain border"
              />
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={uploading}>
            {uploading ? 'Uploading...' : 'Create Payment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
