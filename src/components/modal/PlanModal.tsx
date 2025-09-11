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
import { PlanForm } from '@/types';

interface PlanModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: PlanForm, id?: string) => void;
  initialData?: PlanForm;
}

export default function PlanModal({
  visible,
  onClose,
  onSubmit,
  initialData,
}: PlanModalProps) {
  const [form, setForm] = useState<PlanForm>({
    name: '',
    description: '',
    price: 0,
    interval: 'MONTHLY',
    features: [] as string[],
    status: 'ACTIVE',
    featureInput: '',
  });

  useEffect(() => {
    if (initialData) setForm({ ...initialData, featureInput: '' });
  }, [initialData]);

  if (!visible) return null;

  const addFeature = () => {
    if (form.featureInput?.trim()) {
      setForm({
        ...form,
        features: [...form.features, form.featureInput.trim()],
        featureInput: '',
      });
    }
  };

  const removeFeature = (index: number) => {
    setForm({ ...form, features: form.features.filter((_, i) => i !== index) });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'price' ? Number(value) : value,
    }));
  };

  const handleSelectChange = (field: 'status' | 'interval', value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 m-2">
        <h2 className="text-xl font-semibold mb-4">
          {initialData ? 'Edit Plan' : 'Add Plan'}
        </h2>
        <div className="space-y-4">
          <Input
            placeholder="Name"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
          />
          <Input
            placeholder="Description"
            type="text"
            name="description"
            value={form.description}
            onChange={handleChange}
          />
          <Input
            placeholder="Price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />

          <div>
            <label className="block text-sm font-medium mb-1">Interval</label>
            <Select
              value={form.interval}
              onValueChange={(value) => handleSelectChange('interval', value)}
              required
            >
              <SelectTrigger className="mt-1 rounded-md">
                <SelectValue placeholder="Interval" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MONTHLY">Monthly</SelectItem>
                <SelectItem value="YEARLY">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>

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

          {/* Features */}
          <div>
            <label className="block text-sm font-medium mb-1">Features</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {form.features.map((f, i) => (
                <div
                  key={i}
                  className="bg-gray-200 px-2 py-1 rounded flex items-center gap-1"
                >
                  <span>{f}</span>
                  <button
                    onClick={() => removeFeature(i)}
                    className="text-red-500 font-bold"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.featureInput}
                onChange={(e) =>
                  setForm({ ...form, featureInput: e.target.value })
                }
                className="flex-1 rounded-md border border-gray-300 p-2 focus:ring-1 focus:ring-black focus:border-black"
              />
              <Button onClick={addFeature}>Add</Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => onSubmit(form, initialData?.id)}>
            {initialData ? 'Save Changes' : 'Add Plan'}
          </Button>
        </div>
      </div>
    </div>
  );
}
