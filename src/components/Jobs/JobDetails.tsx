import { format } from 'date-fns';
import { Mail, Phone, Calendar, Copy } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useState } from 'react';
import type { Job, Application, WorkerEntity, User } from '@/types';

interface JobDetailsProps {
  job: Job | null;
  open: boolean;
  onClose: () => void;
}

export function JobDetails({ job, open, onClose }: JobDetailsProps) {
  const [showPortfolio, setShowPortfolio] = useState(false);

  if (!job) return null;

  const application: Application | undefined = job.applications[0]; // assuming showing first applicant

  if (!application)
    return (
      <div className="p-6 text-center text-muted-foreground">
        No applications found
      </div>
    );

  const worker: WorkerEntity = application.worker;
  const user: User = job.company.user;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast('Copied', { description: `${label} copied to clipboard.` });
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto pb-10">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-2xl font-bold">Job Details</SheetTitle>
          </SheetHeader>

          <div className="space-y-6">
            {/* Worker Profile */}
            <Card className="border rounded-lg shadow-sm">
              <CardHeader className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 ring-2 ring-muted">
                    <AvatarImage
                      src={worker.profilePhoto || '/placeholder.svg'}
                    />
                    <AvatarFallback className="text-lg font-medium">
                      {getInitials(user.fullName || 'NA')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <CardTitle className="text-xl font-semibold">
                      {user.fullName}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span>{user.email}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 hover:bg-muted rounded-full"
                        onClick={() => copyToClipboard(user.email, 'Email')}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                    {user.phone && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{user.phone}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 hover:bg-muted rounded-full"
                          onClick={() => copyToClipboard(user.phone!, 'Phone')}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    {worker.badges.map((badge, idx) => (
                      <Badge key={idx} className="px-3 py-1 rounded-full">
                        {badge}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Assignment Information */}
            <Card className="border rounded-lg shadow-sm">
              <CardHeader className="p-6">
                <CardTitle className="text-xl font-semibold">
                  Assignment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Status & Admin Approval */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Assignment Status
                    </label>
                    <Badge
                      variant={
                        application.acceptedAssignment.toLowerCase() ===
                        'approved'
                          ? 'default'
                          : 'outline'
                      }
                      className="mt-1 px-3 py-1 rounded-full"
                    >
                      {application.acceptedAssignment}
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Admin Approval
                    </label>
                    <Badge
                      variant={
                        application.adminApproved.toLowerCase() === 'approved'
                          ? 'default'
                          : 'outline'
                      }
                      className="mt-1 px-3 py-1 rounded-full"
                    >
                      {application.adminApproved}
                    </Badge>
                  </div>
                </div>

                {/* Applied At & Job ID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {format(
                        new Date(application.appliedAt),
                        'MMM dd, yyyy HH:mm'
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-sm bg-muted px-3 py-1 rounded-full font-mono">
                      {job.id}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 hover:bg-muted rounded-full"
                      onClick={() => copyToClipboard(job.id, 'Job ID')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Work Types */}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Work Type
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {job.applications
                      .flatMap((app) => app.worker?.workTypes || [])
                      .map((wt, idx) => (
                        <Badge key={idx} className="px-3 py-1 rounded-full">
                          {wt.workType?.name || 'N/A'}
                        </Badge>
                      ))}
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Skills
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {worker.skills.map((skill, idx) => (
                      <Badge
                        key={idx}
                        variant="outline"
                        className="px-3 py-1 rounded-full"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Experience
                  </label>
                  <p className="text-sm mt-1">{worker.experience}</p>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            {worker.portfolio.length > 0 && (
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 rounded-full px-4 py-2 hover:bg-muted transition"
                  onClick={() => setShowPortfolio(true)}
                >
                  View Portfolio
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Portfolio Modal */}
      {worker.portfolio.length > 0 && (
        <Dialog open={showPortfolio} onOpenChange={setShowPortfolio}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Portfolio</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {worker.portfolio.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img
                    src={url}
                    alt={`Portfolio ${idx + 1}`}
                    className="w-full h-40 object-cover rounded-lg transition-transform group-hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
