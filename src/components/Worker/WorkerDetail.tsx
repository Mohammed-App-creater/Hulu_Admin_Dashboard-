import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Copy, Briefcase, MapPin, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface WorkerDetailsProps {
  worker: any | null;
  open: boolean;
  onClose: () => void;
}

export function WorkerDetails({ worker, open, onClose }: WorkerDetailsProps) {
  if (!worker) return null;

  console.log('worker detail', worker);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast('Copied', { description: `${label} copied to clipboard.` });
  };

  const getInitials = (name: string) =>
    name
      ? name
          .split(' ')
          .map((n) => n.charAt(0).toUpperCase())
          .join('')
      : 'W';

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto pb-10">
        <SheetHeader>
          <SheetTitle>Worker Details</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Profile */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={worker.profilePhoto || ''} />
                  <AvatarFallback>
                    {getInitials(worker.user.fullName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-xl">
                    {worker.user.fullName}
                  </CardTitle>
                  <div className="text-muted-foreground flex items-center gap-2">
                    {worker.user.email}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() =>
                        copyToClipboard(worker.user.email, 'Email')
                      }
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Professional Info */}
          <Card>
            <CardHeader>
              <CardTitle>Professional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span>{worker.professionalRole}</span>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Experience
                </label>
                <div>{worker.experience}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Skills
                </label>
                <div className="flex flex-wrap gap-1">
                  {worker.skills.map((skill: string, i: number) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Availability */}
          <Card>
            <CardHeader>
              <CardTitle>Availability</CardTitle>
            </CardHeader>
            <CardContent>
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
                    {Array.isArray(worker.availability.time) &&
                    worker.availability.time.length > 0
                      ? worker.availability.time.join(', ')
                      : 'N/A'}
                  </span>
                </div>
              ) : (
                <span className="text-muted-foreground">Unavailable</span>
              )}
            </CardContent>
          </Card>

          {/* role and badge */}
          <Card>
            <CardHeader>
              <CardTitle>Worker Documents</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* National ID */}
              <div className="flex gap-3">
                <span className="font-medium">National ID</span>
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
              </div>

              {/* Role */}
              <div className="flex gap-3">
                <span className="font-medium">Role</span>
                {worker.professionalRole ? (
                  <span>{worker.professionalRole}</span>
                ) : (
                  <span className="text-muted-foreground">N/A</span>
                )}
              </div>

              {/* Badges */}
              <div className="flex gap-3">
                <span className="font-medium">Badges</span>
                {worker.badges && worker.badges.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {worker.badges.slice(0, 3).map((b: string, idx: number) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {b}
                      </Badge>
                    ))}
                    {worker.badges.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{worker.badges.length - 3}
                      </Badge>
                    )}
                  </div>
                ) : (
                  <span className="text-muted-foreground">N/A</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* availability */}
          <Card>
            <CardHeader>
              <CardTitle>Availability</CardTitle>
            </CardHeader>
            <CardContent>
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
                    {Array.isArray(worker.availability.time) &&
                    worker.availability.time.length > 0
                      ? worker.availability.time.join(', ')
                      : 'N/A'}
                  </span>
                </div>
              ) : (
                <span className="text-muted-foreground">Unavailable</span>
              )}
            </CardContent>
          </Card>

          {/* Category / Specialities / Work Types */}
          <Card>
            <CardHeader>
              <CardTitle>Expertise</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Category
                </label>
                <div>{worker.category?.name || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Specialities
                </label>
                <div className="flex flex-wrap gap-1">
                  {worker.specialities.map((spec: any, i: number) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {spec.speciality.name}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Work Types
                </label>
                <div className="flex flex-wrap gap-1">
                  {worker.workTypes.map((wt: any, i: number) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {wt.workType.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Portfolio */}
          <Card>
            <CardHeader>
              <CardTitle>Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              {worker.portfolio && worker.portfolio.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {worker.portfolio.map((url: string, i: number) => (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline text-xs break-all"
                    >
                      Portfolio {i + 1}
                    </a>
                  ))}
                </div>
              ) : (
                <div className="text-muted-foreground text-sm">
                  No portfolio uploaded
                </div>
              )}
            </CardContent>
          </Card>

          {/* Applications & Reviews */}
          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4">
              <Badge variant="outline">
                Applications: {worker._count.applications}
              </Badge>
              <Badge variant="outline">Reviews: {worker._count.reviews}</Badge>
            </CardContent>
          </Card>

          {/* Actions */}
          {/* <div className="flex gap-2 pt-4">
            <Button variant="outline" className="flex-1 bg-transparent">
              Message Worker
            </Button>
            <Button className="flex-1">Assign Job</Button>
          </div> */}
        </div>
      </SheetContent>
    </Sheet>
  );
}
