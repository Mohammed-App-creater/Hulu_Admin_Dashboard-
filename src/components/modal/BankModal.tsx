import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Bank, CreateBank } from '@/types';

interface BankModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: CreateBank, id?: string) => void;
  initialData?: Bank | null;
}

export default function BankModal({
  visible,
  onClose,
  onSubmit,
  initialData,
}: BankModalProps) {
  const [form, setForm] = useState<CreateBank>({
    name: '',
    accountName: '',
    accountNo: '',
    status: 'ACTIVE',
    type: 'BANK',
  });

  // For inputs
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // For select
  // Generic select handler
  const handleSelectChange = (field: 'status' | 'type', value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    if (initialData) setForm(initialData);
  }, [initialData]);

  const handleSubmit = () => {
    if (initialData) {
      onSubmit(form, initialData.id);
    }
    onSubmit(form);
    onClose();
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 m-2">
        <h2 className="text-xl font-semibold mb-4">
          {initialData ? 'Edit Bank' : 'Add Bank'}
        </h2>
        <div className="space-y-4">
          <Input
            placeholder="Bank Name"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
          />
          <Input
            placeholder="Account Name"
            type="text"
            name="accountName"
            value={form.accountName}
            onChange={handleChange}
          />
          <Input
            placeholder="Account No"
            type="text"
            name="accountNo"
            value={form.accountNo}
            onChange={handleChange}
          />

          <div className="flex gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <Select
                value={form.status}
                onValueChange={(value) => handleSelectChange('status', value)}
                required
              >
                <SelectTrigger className="mt-1 rounded-md">
                  <SelectValue placeholder="Select a Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Bank Type
              </label>
              <Select
                value={form.type}
                onValueChange={(value) => handleSelectChange('type', value)}
                required
              >
                <SelectTrigger className="mt-1 rounded-md">
                  <SelectValue placeholder="Select a Bank Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANK">Bank</SelectItem>
                  <SelectItem value="WALLET">Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {initialData ? 'Save Changes' : 'Add Bank'}
          </Button>
        </div>
      </div>
    </div>
  );
}
