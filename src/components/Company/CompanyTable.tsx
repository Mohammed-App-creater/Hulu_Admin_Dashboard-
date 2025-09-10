import { format } from 'date-fns';
import {
  MoreHorizontal,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Building2,
  MapPin,
  PowerOff,
  Power,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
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
import { useState } from 'react';
import { useUserStatusToggle } from '@/hooks/useStatusToggler';
import { useUserVerificationToggler } from '@/hooks/useUserVerificationToggler';

interface CompanyTableProps {
  companies: Company[];
  isLoading: boolean;
  selectedCompanies: string[];
  onSelectCompany: (companyId: string) => void;
  onSelectAll: (checked: boolean) => void;
}

export function CompanyTable({
  companies,
  isLoading,
  selectedCompanies,
  onSelectCompany,
  onSelectAll,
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

  const getInitials = (companyName: string) => {
    return companyName
      .split(' ')
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleEdit = () => {};

  const getVerificationBadge = (verification?: string) => {
    if (!verification) return <Badge variant="secondary">N/A</Badge>;

    const variants = {
      APPROVED: 'default',
      PENDING: 'outline',
      REJECTED: 'destructive',
    } as const;

    return (
      <Badge
        variant={
          variants[verification.toUpperCase() as keyof typeof variants] ||
          'secondary'
        }
      >
        {verification.charAt(0).toUpperCase() +
          verification.slice(1).toLowerCase()}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'default',
      inactive: 'destructive',
      pending: 'outline',
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox />
              </TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Industry</TableHead>
              <TableHead>Verification</TableHead>
              <TableHead>Posted Jobs</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Wallet Balance</TableHead>
              <TableHead>Date Joined</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Checkbox disabled />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-muted animate-pulse" />
                    <div className="space-y-1">
                      <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                      <div className="h-3 w-48 bg-muted animate-pulse rounded" />
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-6 w-20 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-16 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-8 w-8 bg-muted animate-pulse rounded" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={
                  selectedCompanies.length === companies.length &&
                  companies.length > 0
                    ? true
                    : selectedCompanies.length > 0 &&
                      selectedCompanies.length < companies.length
                    ? 'indeterminate'
                    : false
                }
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Industry</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Verification</TableHead>
            <TableHead>Posted Jobs</TableHead>

            {/* <TableHead>Rating</TableHead>
            <TableHead>Wallet Balance</TableHead> */}
            <TableHead>Date Joined</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((company) => (
            <TableRow
              key={company.id}
              className="cursor-pointer"
              onClick={() => setSelectedUser(company.user)}
            >
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedCompanies.includes(company.id)}
                  onCheckedChange={() => onSelectCompany(company.id)}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="rounded-lg">
                    <AvatarImage
                      src={company.companyLogo || '/placeholder.svg'}
                    />
                    <AvatarFallback className="rounded-lg">
                      {getInitials(company.user.email || '')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{company.user.email}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {company.businessLocation || 'N/A'}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {company.businessLocation || 'N/A'}
                </Badge>
              </TableCell>
              <TableCell>
                {getStatusBadge(company.user.status.toLocaleLowerCase())}
              </TableCell>
              <TableCell>
                {getVerificationBadge(company.user.verification)}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>{company.jobs.length}</span>
                </div>
              </TableCell>
              {/* <TableCell>
                <div className="flex items-center gap-1">
                  <span>{(company.user?.rating ?? 0).toFixed(1)}</span>
                  <span className="text-muted-foreground">★</span>
                </div>
              </TableCell> */}
              {/* <TableCell>
                <div className="font-medium">
                  ${company.user?.wallet?.balance?.toLocaleString() ?? 0}
                </div>
              </TableCell> */}
              <TableCell>
                {company.user?.createdAt
                  ? format(new Date(company.user.createdAt), 'MMM dd, yyyy')
                  : 'N/A'}
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem
                      onClick={() => setSelectedUser(company.user)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setOpen(true);
                        setSelectCompany({
                          businessLocation: company.businessLocation,
                          verificationDocuments: company.verificationDocuments,
                          companyLogo: company.companyLogo,
                        });
                      }}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Company
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        handleStatusToggle(company.user);
                      }}
                    >
                      {company.user.status.toLocaleLowerCase() === 'active' ? (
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

                    {(company.user.verification.toLocaleLowerCase() ===
                      'rejected' ||
                      company.user.verification.toLocaleLowerCase() ===
                        'pending') && (
                      <DropdownMenuItem
                        onClick={() => handleApprove(company.user)}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve Verification
                      </DropdownMenuItem>
                    )}

                    {(company.user.verification.toLocaleLowerCase() ===
                      'approved' ||
                      company.user.verification.toLocaleLowerCase() ==
                        'pending') && (
                      <DropdownMenuItem
                        onClick={() => handleReject(company.user)}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Reject Verification
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <CompanyRegisterModal
        visible={open}
        onClose={() => setOpen(false)}
        onSubmit={handleEdit}
        isCreating={false}
        mode="edit"
        initialData={selectCompany}
      />
    </div>
  );
}
