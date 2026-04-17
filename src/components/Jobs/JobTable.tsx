import {
  Edit,
  Eye,
  MoreHorizontal,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDeleteJob, useUpdateJob } from '../../hooks/useApi';
import { useAdminStore } from '../../stores/adminStore';
import type { CreateJobForm, Job } from '../../types';
import { toast } from 'sonner';
import JobDialog from '../modal/JobModal';
import { useState } from 'react';
import { JobDetails } from './JobDetails';

interface JobTableProps {
  jobs: Job[];
  isLoading: boolean;
}

const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];

export function JobTable({ jobs, isLoading }: JobTableProps) {
  const { setSelectedJob, selectedJob } = useAdminStore();
  const deleteJob = useDeleteJob();
  const [visible, setVisible] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const { mutate: updateJob, isPending } = useUpdateJob();

  const onSubmit = (data: CreateJobForm, id?: string) => {
    if (id) {
      updateJob({ data, id });
    }
    setVisible(false);
  };

  const handleDelete = async (job: Job) => {
    try {
      await deleteJob.mutateAsync(job.id);
      toast('Job Deleted', {
        description: `${getJobTitle(job)} has been deleted.`,
      });
    } catch {
      toast('Error', {
        description: 'Failed to delete job. Please try again.',
      });
    }
  };

  if (isLoading) {
    return <div className="px-6 py-8 text-center text-[#6B82A8]">Loading jobs...</div>;
  }

  if (jobs.length === 0) {
    return <div className="px-6 py-8 text-center text-[#6B82A8]">No jobs found.</div>;
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#D1DCF0] bg-[#F7F9FC]">
              {[
                'JOB TITLE & ID',
                'COMPANY',
                'STATUS',
                'SKILLS REQUIRED',
                'TYPE',
                'APPLICATIONS',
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
            {jobs.map((job) => {
              const title = getJobTitle(job);
              const location = getJobLocation(job);
              const status = getJobStatus(job);
              const companyName = getCompanyName(job);
              const companyInitials = getInitials(companyName);
              const skills = getJobSkills(job);
              const jobType = getJobType(job);
              const applicationsCount = getApplicationsCount(job);
              const ref = getReferenceId(job.id || title);

              const statusTone = getStatusTone(status);
              const statusLabel = formatLabel(status, 'Pending').toUpperCase();

              return (
                <tr
                  key={job.id}
                  className="cursor-pointer border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]"
                  onClick={() => setSelectedJob(job)}
                >
                  <td className="px-6 py-5">
                    <p className="text-base font-semibold text-[#0F2240]">{title}</p>
                    <p className="mt-0.5 text-xs text-[#6B82A8]">
                      {ref} • {location}
                    </p>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                        style={{
                          backgroundColor:
                            avatarPalette[getHash(companyName) % avatarPalette.length],
                        }}
                      >
                        {companyInitials}
                      </div>
                      <span className="text-[#0F2240]">{companyName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${statusTone.className}`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-1.5">
                      {skills.slice(0, 2).map((skill) => (
                        <span
                          key={`${job.id}-${skill}`}
                          className="rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-2 py-0.5 text-xs text-[#0F2240]"
                        >
                          {skill}
                        </span>
                      ))}
                      {skills.length > 2 && (
                        <span className="rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-2 py-0.5 text-xs text-[#1E5FA8]">
                          +{skills.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-[#0F2240]">{jobType}</td>
                  <td className="px-6 py-5 text-base font-semibold text-[#0F2240]">
                    {applicationsCount}
                  </td>
                  <td
                    className="px-6 py-5"
                    onClick={(event) => {
                      event.stopPropagation();
                    }}
                  >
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
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedJob(job);
                            setOpenDetail(true);
                          }}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedJob(job);
                            setVisible(true);
                          }}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDelete(job)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete Job
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <JobDialog
        open={visible}
        onOpenChange={() => setVisible(false)}
        onSubmit={onSubmit}
        isSubmitting={isPending}
        initialData={selectedJob}
      />

      <JobDetails
        job={selectedJob}
        open={openDetail}
        onClose={() => setOpenDetail(false)}
      />
    </>
  );
}

function getJobTitle(job: Job): string {
  const dynamicJob = job as Job & Record<string, unknown>;
  const candidate =
    (typeof dynamicJob.title === 'string' ? dynamicJob.title : null) ??
    (typeof dynamicJob.name === 'string' ? dynamicJob.name : null) ??
    (typeof dynamicJob.position === 'string' ? dynamicJob.position : null);

  return candidate?.trim() || 'Untitled Job';
}

function getJobLocation(job: Job): string {
  const dynamicJob = job as Job & Record<string, unknown>;
  const candidate =
    (typeof dynamicJob.location === 'string' ? dynamicJob.location : null) ??
    (typeof dynamicJob.jobLocation === 'string' ? dynamicJob.jobLocation : null) ??
    (typeof dynamicJob.city === 'string' ? dynamicJob.city : null);

  return candidate?.trim() || 'Remote';
}

function getJobStatus(job: Job): string {
  const dynamicJob = job as Job & Record<string, unknown>;
  const candidate =
    (typeof dynamicJob.status === 'string' ? dynamicJob.status : null) ?? 'PENDING';

  return candidate.trim() || 'PENDING';
}

function getCompanyName(job: Job): string {
  const dynamicJob = job as Job & Record<string, unknown>;
  const companyCandidate =
    dynamicJob.company && typeof dynamicJob.company === 'object'
      ? (dynamicJob.company as Record<string, unknown>).name
      : null;

  const candidate =
    (typeof companyCandidate === 'string' ? companyCandidate : null) ??
    (typeof dynamicJob.companyName === 'string' ? dynamicJob.companyName : null) ??
    (dynamicJob.company &&
    typeof dynamicJob.company === 'object' &&
    typeof (dynamicJob.company as any).user?.fullName === 'string'
      ? (dynamicJob.company as any).user.fullName
      : null);

  return candidate?.trim() || 'Unknown';
}

function getJobSkills(job: Job): string[] {
  const dynamicJob = job as Job & Record<string, unknown>;
  const rawSkills =
    dynamicJob.requiredSkills ??
    dynamicJob.skills ??
    dynamicJob.skillSet ??
    [];

  if (Array.isArray(rawSkills)) {
    return rawSkills
      .map((skill) => String(skill).trim())
      .filter(Boolean);
  }

  return [];
}

function getJobType(job: Job): string {
  const dynamicJob = job as Job & Record<string, unknown>;
  const candidate =
    (typeof dynamicJob.jobType === 'string' ? dynamicJob.jobType : null) ??
    (typeof dynamicJob.type === 'string' ? dynamicJob.type : null) ??
    (typeof dynamicJob.employmentType === 'string'
      ? dynamicJob.employmentType
      : null);

  return candidate?.trim() || 'N/A';
}

function getApplicationsCount(job: Job): number {
  const dynamicJob = job as Job & Record<string, unknown>;
  const countCandidates = [dynamicJob.applicationsCount, dynamicJob.applications];

  for (const candidate of countCandidates) {
    if (typeof candidate === 'number' && Number.isFinite(candidate)) {
      return candidate;
    }
    if (typeof candidate === 'string') {
      const parsed = Number(candidate);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }
    if (Array.isArray(candidate)) {
      return candidate.length;
    }
  }

  return 0;
}

function getStatusTone(status: string): { className: string } {
  const normalizedStatus = status.toLowerCase();
  if (normalizedStatus === 'active') {
    return { className: 'bg-[#E8F0FB] text-[#1E5FA8]' };
  }

  if (normalizedStatus === 'closed' || normalizedStatus === 'cancelled') {
    return { className: 'bg-[#F0F0F0] text-[#6B82A8]' };
  }

  return { className: 'bg-[#FEF9E7] text-[#B7770D]' };
}

function formatLabel(value: string, fallback: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return fallback;
  }

  return `${trimmedValue.charAt(0).toUpperCase()}${trimmedValue
    .slice(1)
    .toLowerCase()}`;
}

function getHash(value: string): number {
  return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'UN';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function getReferenceId(value: string): string {
  const hash = Math.abs(getHash(value) * 157) % 1000000;
  return `REF-${String(hash).padStart(6, '0')}`;
}
