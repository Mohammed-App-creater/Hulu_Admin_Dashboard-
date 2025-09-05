import {
  MoreHorizontal,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Briefcase,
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
import { useAdminStore } from '../stores/adminStore';
import type { RegisterWorkerForm, Worker, WorkerProfile } from '../types';
import { useState } from 'react';
import RegisterWorkerDialog from './modal/WorkerModal';
import { useUpdateWorkerProfile } from '@/hooks/useApi';

interface WorkerTableProps {
  workers: Worker[];
  isLoading: boolean;
  selectedWorkers: string[];
  onSelectWorker: (workerId: string) => void;
  onSelectAll: (checked: boolean) => void;
}

export function WorkerTable({
  workers,
  isLoading,
  selectedWorkers,
  onSelectWorker,
  onSelectAll,
}: WorkerTableProps) {
  const { setSelectedUser } = useAdminStore();
  const [open, setOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const { mutate: editWorkerDetail, isSuccess } = useUpdateWorkerProfile();

  console.log('worker inside worker table', workers);

  const handleEdit = (worker: Worker) => {
    setEditingWorker(worker);
    setOpen(true);
  };

  const handleEditClose = () => {
    setOpen(false);
    setEditingWorker(null);
  };

  const handleEditSubmit = (data: any) => {
    // submit logic here

    editWorkerDetail(data);

    if (isSuccess) {
      setOpen(false);
      setEditingWorker(null);
    }
  };

  const getSkillBadges = (skills: string[]) => {
    const topSkills = skills.slice(0, 3);
    return (
      <div className="flex flex-wrap gap-1">
        {topSkills.map((skill, index) => (
          <Badge key={index} variant="secondary" className="text-xs">
            {skill}
          </Badge>
        ))}
        {skills.length > 3 && (
          <Badge variant="outline" className="text-xs">
            +{skills.length - 3}
          </Badge>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="rounded-md border p-4 text-center">
        Loading workers...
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
                  selectedWorkers.length === workers.length &&
                  workers.length > 0
                    ? true
                    : selectedWorkers.length > 0 &&
                      selectedWorkers.length < workers.length
                    ? 'indeterminate'
                    : false
                }
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead>Worker</TableHead>
            <TableHead>Professional Role</TableHead>
            <TableHead>Skills</TableHead>
            <TableHead>Experience</TableHead>
            <TableHead>Availability</TableHead>
            <TableHead>National ID</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {workers.map((worker) => {
            return (
              <TableRow
                key={worker.id}
                className="cursor-pointer"
                onClick={() => setSelectedUser(worker)}
              >
                {/* selection checkbox */}
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={selectedWorkers.includes(worker.id)}
                    onCheckedChange={() => onSelectWorker(worker.id)}
                  />
                </TableCell>

                {/* avatar + email */}
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={worker.profilePhoto || ''} />
                      <AvatarFallback></AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{worker.email}</div>
                    </div>
                  </div>
                </TableCell>

                {/* role */}
                <TableCell>{worker.professionalRole}</TableCell>

                {/* skills */}
                <TableCell>{getSkillBadges(worker.skills)}</TableCell>

                {/* experience */}
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <span>{worker.experience}</span>
                  </div>
                </TableCell>

                {/* availability */}
                {/* <TableCell>
                  {worker.availability &&
                  Object.keys(worker.availability).length > 0 ? (
                    <div className="flex flex-col space-y-1">
                      {Object.entries(worker.availability).map(
                        ([day, time]) => (
                          <span key={day} className="text-xs">
                            <strong className="capitalize">{day}:</strong>{' '}
                            {time}
                          </span>
                        )
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">Unavailable</span>
                  )}
                </TableCell> */}

                <TableCell>
                  {worker.availability?.days ? (
                    <div className="flex flex-col space-y-1 text-xs">
                      {/* Days */}
                      <span>
                        <strong>Days:</strong>{' '}
                        {Array.isArray(worker.availability.days)
                          ? worker.availability.days.join(', ') // array of strings
                          : typeof worker.availability.days === 'object'
                          ? Object.entries(worker.availability.days)
                              .filter(([_, available]) => available) // only true days
                              .map(
                                ([day]) =>
                                  day.charAt(0).toUpperCase() + day.slice(1)
                              )
                              .join(', ')
                          : String(worker.availability.days)}{' '}
                        {/* fallback if other */}
                      </span>

                      {/* Hours / time */}
                      <span>
                        <strong>Hours:</strong>{' '}
                        {worker.availability.hours ||
                          (Array.isArray(worker.availability.time)
                            ? worker.availability.time.join(', ')
                            : 'N/A')}
                      </span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">Unavailable</span>
                  )}
                </TableCell>

                {/* national id */}
                <TableCell>
                  {worker.nationalIdUrl ? (
                    <a
                      href={worker.nationalIdUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View
                    </a>
                  ) : (
                    <span className="text-muted-foreground">N/A</span>
                  )}
                </TableCell>

                {/* actions */}
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => setSelectedUser(worker)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          handleEdit(worker);
                          console.log('woker id in edit', worker);
                        }}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Profile
                      </DropdownMenuItem>

                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve Certifications
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <XCircle className="mr-2 h-4 w-4" />
                        Review Portfolio
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {editingWorker && (
        <RegisterWorkerDialog
          open={open}
          onOpenChange={handleEditClose}
          onSubmit={handleEditSubmit}
          isSubmitting={false}
          workerId={editingWorker.userId}
        />
      )}
    </div>
  );
}
