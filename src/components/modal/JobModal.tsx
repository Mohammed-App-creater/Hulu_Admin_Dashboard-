import { Company, CreateJobForm, Job } from '@/types';
import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCompanies } from '@/hooks/useApi';

interface JobDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateJobForm, id?: string) => void; // Updated type
  isSubmitting: boolean;
  initialData?: Job | null;
}

export default function JobDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
  initialData,
}: JobDialogProps) {
  const { data: companyData, isLoading } = useCompanies();
  const companies = companyData as Company[];

  console.log('companies in job dialog', companyData);

  const [formData, setFormData] = useState<CreateJobForm>({
    title: '',
    description: '',
    requiredSkills: [],
    jobLocation: '',
    payRate: 0,
    jobType: '',
    startDate: '',
    duration: '',
    numbersNeedWorker: 0,
    additionalInfo: '',
    companyId: '',
    status: undefined, // Initialize status as undefined for create mode
  });

  // Update form when editing or reset for create
  useEffect(() => {
    if (initialData) {
      // Edit mode: Prefill form with initialData
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        requiredSkills: initialData.requiredSkills || [],
        jobLocation: initialData.jobLocation || '',
        payRate: initialData.payRate || 0,
        jobType: initialData.jobType || '',
        startDate: initialData.startDate
          ? format(parseISO(initialData.startDate), 'yyyy-MM-dd')
          : '',
        duration: initialData.duration
          ? format(parseISO(initialData.duration), 'yyyy-MM-dd')
          : '',
        numbersNeedWorker: initialData.numbersNeedWorker || 0,
        additionalInfo: initialData.additionalInfo || '',
        companyId: initialData.company?.user?.id?.toString() || '',
        status: initialData.status || 'OPEN', // Default to 'OPEN' if status is undefined
      });
    } else {
      // Create mode: Reset form
      setFormData({
        title: '',
        description: '',
        requiredSkills: [],
        jobLocation: '',
        payRate: 0,
        jobType: '',
        startDate: '',
        duration: '',
        numbersNeedWorker: 0,
        additionalInfo: '',
        companyId: '',
        status: undefined, // No status for create
      });
    }
  }, [initialData, open]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        typeof prev[name as keyof CreateJobForm] === 'number'
          ? Number(value)
          : value,
    }));
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skills = e.target.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setFormData({ ...formData, requiredSkills: skills });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // For create mode, exclude status if undefined
    const submitData = formData.status
      ? {
          ...formData,
          startDate:
            formData.startDate && new Date(formData.startDate).toISOString(),

          duration:
            formData.duration && new Date(formData.duration).toISOString(),
        }
      : { ...formData, status: undefined };

    if (initialData) {
      const { companyId, ...dataWithoutCompany } = submitData;
      onSubmit(dataWithoutCompany, initialData.id);
    } else {
      onSubmit(submitData);
    }
  };

  const isEditMode = !!initialData;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[98vh] overflow-auto p-6 sm:rounded-lg bg-background">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-semibold">
            {isEditMode ? 'Edit Job' : 'Create Job'}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {isEditMode
              ? 'Update the details of the job opportunity.'
              : 'Fill in the details to post a new job opportunity.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Title
              </label>
              <Input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="mt-1 rounded-md"
                placeholder="e.g., Software Engineer"
              />
            </div>

            {!isEditMode && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Choose Company
                </label>
                <Select
                  name="companyId"
                  value={formData.companyId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, companyId: value })
                  }
                  required
                >
                  <SelectTrigger className="mt-1 rounded-md">
                    <SelectValue placeholder="Select a company" />
                  </SelectTrigger>
                  <SelectContent>
                    {companies?.map((company) => (
                      <SelectItem
                        key={company.id}
                        value={company.user.id.toString()}
                      >
                        {isLoading ? 'Loading...' : company.user.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-muted-foreground">
                Description
              </label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                required
                className="mt-1 rounded-md"
                placeholder="Describe the job responsibilities and requirements"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-muted-foreground">
                Required Skills (comma-separated)
              </label>
              <Input
                type="text"
                value={formData.requiredSkills.join(', ')}
                onChange={handleSkillsChange}
                className="mt-1 rounded-md"
                placeholder="e.g., JavaScript, React, Node.js"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Job Location
              </label>
              <Input
                type="text"
                name="jobLocation"
                value={formData.jobLocation}
                onChange={handleChange}
                className="mt-1 rounded-md"
                placeholder="e.g., Remote, New York, NY"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Pay Rate ($)
              </label>
              <Input
                type="number"
                name="payRate"
                value={formData.payRate}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="mt-1 rounded-md"
                placeholder="e.g., 50.00"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Job Type
              </label>
              <Input
                type="text"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="mt-1 rounded-md"
                placeholder="e.g., Full-time, Contract"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Start Date
              </label>
              <Input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="mt-1 rounded-md"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Duration (End Date)
              </label>
              <Input
                type="date"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="mt-1 rounded-md"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Number of Workers Needed
              </label>
              <Input
                type="number"
                name="numbersNeedWorker"
                value={formData.numbersNeedWorker}
                onChange={handleChange}
                min="0"
                className="mt-1 rounded-md"
                placeholder="e.g., 1"
              />
            </div>

            {isEditMode && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Status
                </label>
                <Select
                  name="status"
                  value={formData.status || 'OPEN'}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger className="mt-1 rounded-md">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
                    {/* <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem> */}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-muted-foreground">
                Additional Info
              </label>
              <Textarea
                name="additionalInfo"
                value={formData.additionalInfo}
                onChange={handleChange}
                rows={3}
                className="mt-1 rounded-md"
                placeholder="Any additional details about the job"
              />
            </div>
          </div>

          <DialogFooter className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-md hover:bg-muted"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md"
            >
              {isSubmitting
                ? isEditMode
                  ? 'Updating...'
                  : 'Creating...'
                : isEditMode
                ? 'Update Job'
                : 'Create Job'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
