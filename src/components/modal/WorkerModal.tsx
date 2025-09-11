import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Category,
  DaysAvailability,
  RegisterWorkerForm,
  Role,
  Speciality,
  WorkType,
} from '@/types';
import {
  useWorkerCategories,
  useWorkerRoles,
  useWorkerSpecialities,
  useWorkerWorkTypes,
} from '@/hooks/useApi';
import { WorkTypeDialog } from './WorkTypeDialog';
import { SpecialityDialog } from './SpecialityDialog';

interface RegisterWorkerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  isSubmitting: boolean;
  initialData?: RegisterWorkerForm;
  isCreate?: boolean;
  workerId: string;
}

type DayKeys = keyof DaysAvailability['days'];
type TimeKeys = 'morning' | 'afternoon' | 'evening';

export default function RegisterWorkerDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
  initialData,
  isCreate,
  workerId,
}: RegisterWorkerDialogProps) {
  const [formData, setFormData] = useState<RegisterWorkerForm>({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    categoryId: '',
    professionalRole: '',
    experience: '',
    skills: [],
    portfolio: [],
    specialityIds: [],
    workTypeIds: [],
    role: '',
    availability: { days: '', time: '' },
    id: workerId,
  });

  const [editAvailability, setEditAvailability] = useState<DaysAvailability>({
    days: {
      monday: false,
      tuesday: false,
      wednesday: false,
      thursday: false,
      friday: false,
      saturday: false,
      sunday: false,
    },
    time: [],
  });

  const [specialityDialogOpen, setSpecialityDialogOpen] = useState(false);
  const [workTypeDialogOpen, setWorkTypeDialogOpen] = useState(false);

  // -------------------- Fetch Select Data --------------------
  const { data: categories } = useWorkerCategories();
  const { data: roles } = useWorkerRoles();
  const { data: specialities } = useWorkerSpecialities();
  const { data: workType } = useWorkerWorkTypes();

  const categoriesData = categories as Category[];
  const rolesData = roles as Role[];
  const specialitiesData = specialities as Speciality[];
  const workTypeData = workType as WorkType[];

  // -------------------- Load initial data --------------------
  useEffect(() => {
    if (initialData) setFormData(initialData);
  }, [initialData, open]);

  // -------------------- Handlers --------------------
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDayChange = (day: DayKeys) => {
    if (isCreate) {
      const daysArray = formData.availability.days
        ? formData.availability.days.split(',').map((d) => d.trim())
        : [];
      const updatedDays = daysArray.includes(day)
        ? daysArray.filter((d) => d !== day)
        : [...daysArray, day];
      setFormData((prev) => ({
        ...prev,
        availability: { ...prev.availability, days: updatedDays.join(',') },
      }));
    } else {
      setEditAvailability((prev) => ({
        ...prev,
        days: { ...prev.days, [day]: !prev.days[day] },
      }));
    }
  };

  const handleTimeChange = (time: TimeKeys) => {
    if (isCreate) {
      const timeArray = formData.availability.time
        ? formData.availability.time.split(',').map((t) => t.trim())
        : [];
      const updatedTime = timeArray.includes(time)
        ? timeArray.filter((t) => t !== time)
        : [...timeArray, time];
      setFormData((prev) => ({
        ...prev,
        availability: { ...prev.availability, time: updatedTime.join(',') },
      }));
    } else {
      setEditAvailability((prev) => {
        const isSelected = prev.time.includes(time);
        return {
          ...prev,
          time: isSelected
            ? prev.time.filter((t) => t !== time)
            : [...prev.time, time],
        };
      });
    }
  };

  // -------------------- Submit --------------------
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isCreate) {
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: formData.role,
        categoryId: formData.categoryId,
        professionalRole: formData.professionalRole,
        skills: formData.skills,
        specialityIds: formData.specialityIds,
        workTypeIds: formData.workTypeIds,
        portfolio: formData.portfolio,
        experience: formData.experience,
        availability: {
          days: formData.availability.days,
          time: formData.availability.time,
        },
      };
      console.log('this is a payload for create a worker', payload);
      onSubmit(payload);
    } else {
      const payload = {
        skills: formData.skills,
        portfolio: formData.portfolio,
        categoryId: formData.categoryId,
        professionalRole: formData.professionalRole,
        experience: formData.experience,
        availability: editAvailability,
        id: workerId,
      };
      console.log('this is a payload for update a worker', payload);
      onSubmit(payload);
    }
  };

  // -------------------- Render --------------------
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[95vh] overflow-y-auto p-6 sm:rounded-lg">
        <DialogHeader>
          <DialogTitle>
            {isCreate ? 'Register Worker' : 'Edit Worker'}
          </DialogTitle>
          <DialogDescription>
            {isCreate
              ? 'Fill in the details to register a new worker.'
              : 'Update the worker profile details.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isCreate && (
              <>
                <InputField
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
                <InputField
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  type="email"
                />
                <InputField
                  label="Password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  type="password"
                />
                <InputField
                  label="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
                <SelectField
                  label="Role"
                  value={formData.role}
                  onValueChange={(val) =>
                    setFormData((prev) => ({ ...prev, role: val }))
                  }
                  options={[
                    { value: 'ADMIN', label: 'Admin' },
                    { value: 'WORKER', label: 'Worker' },
                    { value: 'COMPANY', label: 'Company' },
                  ]}
                />
              </>
            )}

            <SelectField
              label="Professional Role"
              value={formData.professionalRole}
              onValueChange={(val) =>
                setFormData((prev) => ({ ...prev, professionalRole: val }))
              }
              options={
                rolesData?.map((r) => ({ value: r.id, label: r.name })) ?? []
              }
            />

            <SelectField
              label="Category"
              value={formData.categoryId ?? ''}
              onValueChange={(val) =>
                setFormData((prev) => ({ ...prev, categoryId: val }))
              }
              options={
                categoriesData?.map((c) => ({ value: c.id, label: c.name })) ??
                []
              }
            />

            <InputField
              label="Experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
            />

            <ArrayInputField
              label="Skills"
              value={formData.skills}
              onChange={(vals) =>
                setFormData((prev) => ({ ...prev, skills: vals }))
              }
            />

            <ArrayInputField
              label="Portfolio Links"
              value={formData.portfolio}
              onChange={(vals) =>
                setFormData((prev) => ({ ...prev, portfolio: vals }))
              }
            />

            {/* Specialities & Work Types */}
            {isCreate && (
              <>
                <DialogSelectField
                  label="Specialities"
                  selected={formData.specialityIds}
                  onOpenChange={setSpecialityDialogOpen}
                  open={specialityDialogOpen}
                  options={specialitiesData}
                  onChange={(newIds) =>
                    setFormData((prev) => ({ ...prev, specialityIds: newIds }))
                  }
                />

                <DialogSelectField
                  label="Work Types"
                  selected={formData.workTypeIds}
                  onOpenChange={setWorkTypeDialogOpen}
                  open={workTypeDialogOpen}
                  options={workTypeData}
                  onChange={(newIds) =>
                    setFormData((prev) => ({ ...prev, workTypeIds: newIds }))
                  }
                />
              </>
            )}

            {/* Availability Days */}
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Availability Days
              </label>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    'monday',
                    'tuesday',
                    'wednesday',
                    'thursday',
                    'friday',
                    'saturday',
                    'sunday',
                  ] as DayKeys[]
                ).map((day) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      checked={
                        isCreate
                          ? formData.availability.days.split(',').includes(day)
                          : editAvailability.days[day]
                      }
                      onCheckedChange={() => handleDayChange(day)}
                    />
                    <span className="capitalize text-sm">{day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability Time */}
            <div className="sm:col-span-2 mt-2">
              <label className="text-sm font-medium text-gray-700">
                Availability Time
              </label>
              <div className="mt-2 flex space-x-4">
                {(['morning', 'afternoon', 'evening'] as TimeKeys[]).map(
                  (time) => (
                    <div key={time} className="flex items-center space-x-2">
                      <Checkbox
                        checked={
                          isCreate
                            ? formData.availability.time
                                .split(',')
                                .includes(time)
                            : editAvailability.time.includes(time)
                        }
                        onCheckedChange={() => handleTimeChange(time)}
                      />
                      <span className="capitalize text-sm">{time}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isCreate
                  ? 'Registering...'
                  : 'Updating...'
                : isCreate
                ? 'Register Worker'
                : 'Update Worker'}
            </Button>
          </DialogFooter>
        </form>

        {/* Dialogs for Specialities & Work Types */}
        <SpecialityDialog
          open={specialityDialogOpen}
          onOpenChange={setSpecialityDialogOpen}
          specialities={specialitiesData}
          selected={formData.specialityIds}
          onChange={(ids) =>
            setFormData((prev) => ({ ...prev, specialityIds: ids }))
          }
        />

        <WorkTypeDialog
          open={workTypeDialogOpen}
          onOpenChange={setWorkTypeDialogOpen}
          workTypes={workTypeData}
          selected={formData.workTypeIds}
          onChange={(ids) =>
            setFormData((prev) => ({ ...prev, workTypeIds: ids }))
          }
        />
      </DialogContent>
    </Dialog>
  );
}

// -------------------- Reusable Components --------------------
const InputField = ({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
}) => (
  <div>
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <Input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className="mt-1"
    />
  </div>
);

export const SelectField = ({
  label,
  value,
  onValueChange,
  options,
}: {
  label: string;
  value: string;
  onValueChange: (val: string) => void;
  options: { value: string; label: string }[];
}) => (
  <div>
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="mt-1">
        <SelectValue placeholder={`Select ${label}`} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

const DialogSelectField = ({
  label,
  selected,
  onChange,
  open,
  onOpenChange,
  options,
}: {
  label: string;
  selected: string[];
  onChange: (ids: string[]) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: { id: string; name: string }[];
}) => (
  <div className="sm:col-span-2">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <Button
      type="button"
      variant="outline"
      className="mt-1 w-full justify-between"
      onClick={() => onOpenChange(true)}
    >
      {selected.length > 0 ? `${selected.length} selected` : `Select ${label}`}
    </Button>
  </div>
);

const ArrayInputField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (vals: string[]) => void;
}) => (
  <div className="sm:col-span-2">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <Input
      type="text"
      value={value.join(', ')}
      onChange={(e) => onChange(e.target.value.split(',').map((v) => v.trim()))}
      className="mt-1"
    />
  </div>
);
