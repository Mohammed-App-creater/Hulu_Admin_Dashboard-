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
  useWorker,
  useWorkerCategories,
  useWorkerRoles,
  useWorkerSpecialities,
  useWorkerWorkType,
} from '@/hooks/useApi';
import { WorkTypeDialog } from './WorkTypeDialog';
import { SpecialityDialog } from './SpecialityDialog';

interface RegisterWorkerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: RegisterWorkerForm) => void;
  isSubmitting: boolean;
  initialData?: RegisterWorkerForm;
  isCreate?: boolean;
  workerId: string;
}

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
    categoryId: null,
    professionalRole: '',
    experience: '',
    skills: [],
    portfolio: [],
    specialityIds: [],
    workTypeIds: [],
    role: '',
    availability: {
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
    },
    id: workerId,
  });

  const [specialityDialogOpen, setSpecialityDialogOpen] = useState(false);
  const [workTypeDialogOpen, setWorkTypeDialogOpen] = useState(false);

  // Fetch data for selects
  const { data: categories } = useWorkerCategories();
  const { data: roles } = useWorkerRoles();
  const { data: specialities } = useWorkerSpecialities();
  const { data: workType } = useWorkerWorkType();

  const categoriesData = categories as Category[];
  const rolesData = roles as Role[];
  const specialitiesData = specialities as Speciality[];
  const workTypeData = workType as WorkType[];

  useEffect(() => {
    if (initialData) setFormData(initialData);
  }, [initialData, open]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleArrayChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'skills' | 'portfolio'
  ) => {
    const values = e.target.value.split(',').map((s) => s.trim());
    setFormData({ ...formData, [field]: values });
  };

  const handleDayChange = (day: keyof DaysAvailability['days']) => {
    setFormData({
      ...formData,
      availability: {
        ...formData.availability,
        days: {
          ...formData.availability.days,
          [day]: !formData.availability.days[day],
        },
      },
    });
  };

  const handleTimeChange = (time: string) => {
    const exists = formData.availability.time.includes(time);
    setFormData({
      ...formData,
      availability: {
        ...formData.availability,
        time: exists
          ? formData.availability.time.filter((t) => t !== time)
          : [...formData.availability.time, time],
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = isCreate
      ? {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          category: formData.categoryId,
          professionalRole: formData.professionalRole,
          experience: formData.experience,
          skills: formData.skills,
          portfolio: formData.portfolio,
          specialityIds: formData.specialityIds,
          workTypeIds: formData.workTypeIds,
          role: formData.role,
          availability: formData.availability,
        }
      : {
          category: formData.categoryId,
          professionalRole: formData.professionalRole,
          availability: formData.availability,
          experience: formData.experience,
          skills: formData.skills,
          portfolio: formData.portfolio,
          id: formData.id,
        };
    onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[95vh] overflow-y-auto over p-6 sm:rounded-lg">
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

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isCreate && (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <Input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <Input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <Input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="mt-1"
                  />
                </div>

                {/* Roles */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Roles
                  </label>
                  <Select
                    value={formData.role}
                    onValueChange={(val) =>
                      setFormData({ ...formData, role: val })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select role(s)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                      <SelectItem value="WORKER">Worker</SelectItem>
                      <SelectItem value="COMPANY">Company</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {/* <div>
              <label className="text-sm font-medium text-gray-700">
                Professional Role
              </label>
              <Input
                type="text"
                name="professionalRole"
                value={formData.professionalRole}
                onChange={handleChange}
                className="mt-1"
              />
            </div> */}

            {/* Professional Role */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Professional Role
              </label>
              <Select
                value={formData.professionalRole ?? ''}
                onValueChange={(val) =>
                  setFormData({ ...formData, professionalRole: val })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a Proffessional Role" />
                </SelectTrigger>
                <SelectContent>
                  {rolesData?.map((r: any) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Category */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Category
              </label>
              <Select
                value={formData.categoryId ?? ''}
                onValueChange={(val) =>
                  setFormData({ ...formData, categoryId: val })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categoriesData?.map((c: any) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Experience */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Experience
              </label>
              <Input
                type="text"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                className="mt-1"
              />
            </div>

            {isCreate && (
              <>
                {/* Specialities */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Specialities
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-1 w-full justify-between"
                    onClick={() => setSpecialityDialogOpen(true)}
                  >
                    {formData.specialityIds.length > 0
                      ? `${formData.specialityIds.length} selected`
                      : 'Select Specialities'}
                  </Button>

                  <SpecialityDialog
                    open={specialityDialogOpen}
                    onOpenChange={setSpecialityDialogOpen}
                    specialities={specialitiesData ?? []}
                    selected={formData.specialityIds}
                    onChange={(newIds: any) =>
                      setFormData({ ...formData, specialityIds: newIds })
                    }
                  />
                </div>

                {/* Work Types */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Work Types
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-1 w-full justify-between"
                    onClick={() => setWorkTypeDialogOpen(true)}
                  >
                    {formData.workTypeIds.length > 0
                      ? `${formData.workTypeIds.length} selected`
                      : 'Select Work Types'}
                  </Button>

                  <WorkTypeDialog
                    open={workTypeDialogOpen}
                    onOpenChange={setWorkTypeDialogOpen}
                    workTypes={workTypeData ?? []}
                    selected={formData.workTypeIds}
                    onChange={(newIds: any) =>
                      setFormData({ ...formData, workTypeIds: newIds })
                    }
                  />
                </div>
              </>
            )}

            {/* Skills */}
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Skills (comma separated)
              </label>
              <Input
                type="text"
                value={(formData.skills ?? []).join(', ')}
                onChange={(e) => handleArrayChange(e, 'skills')}
                className="mt-1"
              />
            </div>

            {/* Portfolio */}
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Portfolio Links (comma separated)
              </label>
              <Input
                type="text"
                value={(formData.portfolio ?? []).join(', ')}
                onChange={(e) => handleArrayChange(e, 'portfolio')}
                className="mt-1"
              />
            </div>

            {/* Availability */}
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Availability
              </label>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.keys(formData.availability.days).map((day) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      checked={
                        formData.availability.days[
                          day as keyof DaysAvailability['days']
                        ]
                      }
                      onCheckedChange={() =>
                        handleDayChange(day as keyof DaysAvailability['days'])
                      }
                    />
                    <span className="capitalize text-sm">{day}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                {['morning', 'afternoon', 'evening'].map((t) => (
                  <Button
                    key={t}
                    type="button"
                    variant={
                      formData.availability.time.includes(t)
                        ? 'default'
                        : 'outline'
                    }
                    onClick={() => handleTimeChange(t)}
                    className="flex-1"
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6">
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
      </DialogContent>
    </Dialog>
  );
}
