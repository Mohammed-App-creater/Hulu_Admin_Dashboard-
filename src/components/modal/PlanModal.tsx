import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface PlanModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: any;
}

export default function PlanModal({
  visible,
  onClose,
  onSubmit,
  initialData,
}: PlanModalProps) {
  const [form, setForm] = useState({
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
    if (form.featureInput.trim()) {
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
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 m-2">
        <h2 className="text-xl font-semibold mb-4">
          {initialData ? 'Edit Plan' : 'Add Plan'}
        </h2>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={handleChange} />
          <Input
            label="Description"
            value={form.description}
            onChange={handleChange}
          />
          <Input
            label="Price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          <Select
            label="Interval"
            options={['MONTHLY', 'YEARLY']}
            value={form.interval}
            onChange={handleChange}
          />
          <Select
            label="Status"
            options={['ACTIVE', 'INACTIVE']}
            value={form.status}
            onChange={handleChange}
          />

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
          <Button onClick={() => onSubmit(form)}>
            {initialData ? 'Save Changes' : 'Add Plan'}
          </Button>
        </div>
      </div>
    </div>
  );
}

const Input = ({ label, value, onChange, type = 'text' }: any) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-gray-300 p-2 focus:ring-1 focus:ring-black focus:border-black"
    />
  </div>
);

const Select = ({ label, options, value, onChange }: any) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-gray-300 p-2 focus:ring-1 focus:ring-black focus:border-black"
    >
      {options.map((opt: string) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);
