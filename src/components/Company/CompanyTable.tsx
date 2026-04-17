import { format } from 'date-fns';
import {
  CheckCircle,
  Clock,
  Edit,
  Eye,
  MoreHorizontal,
  Power,
  PowerOff,
  XCircle,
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
import { useAdminStore } from '../../stores/adminStore';
import type { Company, EditCompanyForm, User } from '../../types';
import CompanyRegisterModal from '../modal/companyModal';
import { useState, type ReactNode } from 'react';
import { useUserStatusToggle } from '@/hooks/useStatusToggler';
import { useUserVerificationToggler } from '@/hooks/useUserVerificationToggler';

interface CompanyTableProps {
  companies?: Company[];
  isLoading: boolean;
}

export function CompanyTable({
  companies,
  isLoading,
}: CompanyTableProps) {
  const { setSelectedUser } = useAdminStore();
  const [open, setOpen] = useState(false);
  const [selectCompany, setSelectCompany] = useState<EditCompanyForm>({
    companyLogo: '',
    businessLocation: '',
    verificationDocuments: [],
  });

  const { handleStatusToggle } = useUserStatusToggle();
  const { handleReject, handleApprove } = useUserVerificationToggler();

  const handleEdit = () => {};

  const rows = companies ?? [];

  if (isLoading) {
    return (
      <div className="px-6 py-8 text-center text-[#6B82A8]">Loading companies...</div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="px-6 py-8 text-center text-[#6B82A8]">No companies found.</div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#D1DCF0] bg-[#F7F9FC]">
              {[
                'COMPANY NAME',
                'INDUSTRY',
                'STATUS',
                'VERIFICATION',
                'POSTED JOBS',
                'DATE JOINED',
                '',
              ].map((header) => (
                <th
                  key={header || 'actions'}
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((company) => {
              const displayName = getCompanyDisplayName(company);
              const companyIndustry = getCompanyIndustry(company);
              const status = getCompanyStatus(company);
              const verification = getCompanyVerification(company);
              const postedJobs = getCompanyPostedJobs(company);
              const joinedDate = getCompanyJoinDate(company);
              const companyUser = getCompanyUser(company);

              const statusTone = getStatusTone(status);
              const verificationTone = getVerificationTone(verification);
              const statusLabel = formatLabel(status, 'Pending').toUpperCase();
              const verificationLabel = formatLabel(verification, 'Pending');
              const initials = displayName
                .split(' ')
                .slice(0, 2)
                .map((w: string) => w[0] ?? '')
                .join('')
                .toUpperCase();
              const companyId = getCompanyIdentifier(displayName);

              return (
                <tr
                  key={company.id}
                  className="cursor-pointer border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]"
                  onClick={() => companyUser && setSelectedUser(companyUser)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#E8F0FB] text-lg font-bold"
                        style={{
                          color: avatarPalette[getHash(displayName) % avatarPalette.length],
                        }}
                      >
                        {initials}
                      </div>
                      <div>
                        <p className="font-semibold text-[#0F2240]">{displayName}</p>
                        <p className="mt-0.5 text-xs text-[#6B82A8]">
                          ID: {companyId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#0F2240]">{companyIndustry}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${statusTone.className}`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 text-sm ${verificationTone.className}`}>
                      {verificationTone.icon}
                      {verificationLabel}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-base font-bold text-[#0F2240]">{postedJobs}</td>
                  <td className="px-6 py-4 text-sm text-[#6B82A8]">
                    <p>{joinedDate.monthDay}</p>
                    <p>{joinedDate.year}</p>
                  </td>
                  <td
                    className="px-6 py-4"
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
                          onClick={() => companyUser && setSelectedUser(companyUser)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setOpen(true);
                            setSelectCompany({
                              businessLocation:
                                (company as Company & Record<string, unknown>)
                                  .businessLocation ?? '',
                              verificationDocuments:
                                company.verificationDocuments ?? [],
                              companyLogo: company.companyLogo ?? '',
                            });
                          }}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Company
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => companyUser && handleStatusToggle(companyUser)}
                          disabled={!companyUser}
                        >
                          {status.toLowerCase() === 'active' ? (
                            <>
                              <PowerOff className="mr-2 h-4 w-4" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <Power className="mr-2 h-4 w-4" />
                              Activate
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {(verification.toLowerCase() === 'rejected' ||
                          verification.toLowerCase() === 'pending') && (
                          <DropdownMenuItem
                            onClick={() => companyUser && handleApprove(companyUser)}
                            disabled={!companyUser}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Approve Verification
                          </DropdownMenuItem>
                        )}
                        {(verification.toLowerCase() === 'approved' ||
                          verification.toLowerCase() === 'pending') && (
                          <DropdownMenuItem
                            onClick={() => companyUser && handleReject(companyUser)}
                            disabled={!companyUser}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject Verification
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <CompanyRegisterModal
        visible={open}
        onClose={() => setOpen(false)}
        onSubmit={handleEdit}
        isCreating={false}
        mode="edit"
        initialData={selectCompany}
      />
    </>
  );
}

const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];

function getCompanyDisplayName(company: Company): string {
  const companyRecord = company as Company & {
    name?: string;
    companyName?: string;
  };

  const rawName =
    companyRecord.name ??
    companyRecord.companyName ??
    (company as any).user?.email ??
    (company as any).email ??
    'Company';

  const displayName = rawName.includes('@')
    ? rawName
        .split('@')[0]
        .replace(/[._\-]/g, ' ')
        .replace(/\b\w/g, (c: string) => c.toUpperCase())
    : rawName;

  return displayName;
}

function getCompanyIndustry(company: Company): string {
  const dynamicCompany = company as Company & Record<string, unknown>;
  const candidate =
    (typeof dynamicCompany.industry === 'string' ? dynamicCompany.industry : null) ??
    (typeof dynamicCompany.category === 'string' ? dynamicCompany.category : null) ??
    (typeof dynamicCompany.businessType === 'string'
      ? dynamicCompany.businessType
      : null);

  return candidate?.trim() || 'General';
}

function getCompanyStatus(company: Company): string {
  const dynamicCompany = company as Company & Record<string, unknown>;
  const candidate =
    (typeof dynamicCompany.status === 'string' ? dynamicCompany.status : null) ??
    company.user?.status;

  return candidate?.trim() || 'INACTIVE';
}

function getCompanyVerification(company: Company): string {
  const dynamicCompany = company as Company & Record<string, unknown>;
  const candidate =
    (typeof dynamicCompany.verificationStatus === 'string'
      ? dynamicCompany.verificationStatus
      : null) ??
    (typeof dynamicCompany.verification === 'string'
      ? dynamicCompany.verification
      : null) ??
    company.user?.verification;

  return candidate?.trim() || 'PENDING';
}

function getCompanyPostedJobs(company: Company): number {
  const dynamicCompany = company as Company & Record<string, unknown>;
  const postedJobsCandidates = [
    dynamicCompany.postedJobs,
    dynamicCompany.jobCount,
    dynamicCompany.totalJobs,
  ];

  for (const candidate of postedJobsCandidates) {
    const parsed = toNumber(candidate);
    if (parsed !== null) {
      return parsed;
    }
  }

  if (Array.isArray(company.jobs)) {
    return company.jobs.length;
  }

  return 0;
}

function getCompanyJoinDate(company: Company): { monthDay: string; year: string } {
  const dynamicCompany = company as Company & Record<string, unknown>;
  const candidate =
    (typeof dynamicCompany.createdAt === 'string' ? dynamicCompany.createdAt : null) ??
    (typeof dynamicCompany.joinedAt === 'string' ? dynamicCompany.joinedAt : null) ??
    (typeof dynamicCompany.dateJoined === 'string'
      ? dynamicCompany.dateJoined
      : null) ??
    company.user?.createdAt;

  if (!candidate) {
    return { monthDay: '—', year: '—' };
  }

  const parsedDate = new Date(candidate);
  if (Number.isNaN(parsedDate.getTime())) {
    return { monthDay: '—', year: '—' };
  }

  return {
    monthDay: format(parsedDate, 'MMM dd'),
    year: format(parsedDate, 'yyyy'),
  };
}

function getCompanyUser(company: Company): User | null {
  const dynamicCompany = company as Company & Record<string, unknown>;
  const userCandidate = dynamicCompany.user;

  if (userCandidate && typeof userCandidate === 'object') {
    return userCandidate as User;
  }

  return null;
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  return null;
}

function getHash(value: string): number {
  return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function getCompanyIdentifier(companyName: string): string {
  const normalized = companyName.trim().toUpperCase().replace(/[^A-Z]/g, '');
  const prefix = (normalized.slice(0, 2) || 'CP').padEnd(2, 'X');
  const serial = String(Math.abs(getHash(companyName) * 97) % 100000).padStart(5, '0');
  return `${prefix}-${serial}`;
}

function getStatusTone(status: string): { className: string } {
  const normalizedStatus = status.toLowerCase();
  if (normalizedStatus === 'active') {
    return { className: 'bg-[#E8F0FB] text-[#1E5FA8]' };
  }

  if (normalizedStatus === 'pending') {
    return { className: 'bg-[#FEF9E7] text-[#B7770D]' };
  }

  return { className: 'bg-[#EEF2F7] text-[#6B7280]' };
}

function getVerificationTone(verification: string): {
  className: string;
  icon: ReactNode;
} {
  const normalizedVerification = verification.toLowerCase();
  if (normalizedVerification === 'approved') {
    return {
      className: 'text-[#1E5FA8]',
      icon: <CheckCircle className="h-4 w-4" />,
    };
  }

  if (normalizedVerification === 'rejected' || normalizedVerification === 'declined') {
    return {
      className: 'text-[#C0392B]',
      icon: <XCircle className="h-4 w-4" />,
    };
  }

  return {
    className: 'text-[#6B82A8]',
    icon: <Clock className="h-4 w-4" />,
  };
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
