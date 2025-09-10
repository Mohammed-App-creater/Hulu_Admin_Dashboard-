import { Company, CreateJobForm } from '@/types';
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
  onSubmit: (data: CreateJobForm) => void;
  isSubmitting: boolean;
  initialData?: CreateJobForm;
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

  console.log('companies in create a job dialog', companyData);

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
  });

  // Update form when editing
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      // reset when no initialData (create)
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
      });
    }
  }, [initialData, open]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skills = e.target.value.split(',').map((s) => s.trim());
    setFormData({ ...formData, requiredSkills: skills });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const isEditMode = !!initialData;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[98vh] overflow-auto p-6 sm:rounded-lg">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Job' : 'Create Job'}</DialogTitle>
          <DialogDescription>
            {isEditMode
              ? 'Update the details of the job opportunity.'
              : 'Fill in the details to post a new job opportunity.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1">Choose Company</label>
              <Select
                name="companyId"
                value={formData.companyId}
                onValueChange={(value) =>
                  setFormData({ ...formData, companyId: value })
                }
                required
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a company" />
                </SelectTrigger>
                <SelectContent>
                  {companies?.map((company) => (
                    <SelectItem
                      key={company.id}
                      value={company.user.id.toString()}
                    >
                      {isLoading ? 'loading' : company.user.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-medium">
                Required Skills (comma separated)
              </label>
              <Input
                type="text"
                value={formData.requiredSkills.join(', ')}
                onChange={handleSkillsChange}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Job Location</label>
              <Input
                type="text"
                name="jobLocation"
                value={formData.jobLocation}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Pay Rate</label>
              <Input
                type="number"
                name="payRate"
                value={formData.payRate}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Job Type</label>
              <Input
                type="text"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Duration (End Date)</label>
              <Input
                type="date"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                Number of Workers Needed
              </label>
              <Input
                type="number"
                name="numbersNeedWorker"
                value={formData.numbersNeedWorker}
                onChange={handleChange}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-medium">Additional Info</label>
              <Textarea
                name="additionalInfo"
                value={formData.additionalInfo}
                onChange={handleChange}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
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
