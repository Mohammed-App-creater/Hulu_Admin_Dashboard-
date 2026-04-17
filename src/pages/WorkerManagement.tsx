import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateWorker, useWorkers } from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import { useMemo, useState } from 'react';
import { RegisterWorkerForm, WorkerFilters, WorkerEntity } from '@/types';
import RegisterWorkerDialog from '@/components/modal/WorkerModal';
import { FilterOption, GenericFiltersUI } from '@/components/GenericFiltersUi';
import { WorkerDetails } from '@/components/Worker/WorkerDetail';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';

const weeklyData = [
  { day: 'Mon', value: 40 },
  { day: 'Tue', value: 55 },
  { day: 'Wed', value: 85 },
  { day: 'Thu', value: 60 },
  { day: 'Fri', value: 45 },
  { day: 'Sat', value: 30 },
  { day: 'Sun', value: 20 },
];

const topRoles = [
  { role: 'Pipe Fitter', count: 342, pct: 85 },
  { role: 'Electrician', count: 201, pct: 50 },
  { role: 'Mason', count: 134, pct: 33 },
  { role: 'Welder', count: 98, pct: 24 },
];

const avatarPalette = ['#1E5FA8', '#2E6FB8', '#3C7DC5', '#4D89CC', '#5B96D3'];
const BAR_SEGMENTS = 6;
const pillBaseClass = 'rounded-full px-4 py-1.5 text-sm transition-colors';

export function WorkerManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [sortBy, setSortBy] = useState('recent');
  const { selectedWorker, setSelectedWorker, workerFilters, setWorkerFilters } =
    useAdminStore();
  const [open, setOpen] = useState(false);

  const { data: workersData, isLoading, error } = useWorkers(workerFilters);
  const allWorkers = workersData || [];

  const { mutate: createWorker, isError, isSuccess } = useCreateWorker();
  const efficiencyPercent = 94.2;
  const ringRadius = 36;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringFilled = ringCircumference * (efficiencyPercent / 100);

  const pageSize = 10;

  const sortedWorkers = useMemo(() => {
    const workers = [...allWorkers];

    if (sortBy === 'name') {
      return workers.sort((a, b) =>
        getWorkerName(a).localeCompare(getWorkerName(b))
      );
    }

    if (sortBy === 'experience') {
      return workers.sort(
        (a, b) => getExperienceYears(b) - getExperienceYears(a)
      );
    }

    return workers.sort((a, b) => {
      const aDate = getCreatedAtTimestamp(a);
      const bDate = getCreatedAtTimestamp(b);
      return bDate - aDate;
    });
  }, [allWorkers, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedWorkers.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedWorkers = sortedWorkers.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  );

  const startIndex =
    sortedWorkers.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const endIndex = Math.min(safeCurrentPage * pageSize, sortedWorkers.length);

  const handleCloseModal = () => {
    setOpen(false);
  };

  const handleSubmit = (data: RegisterWorkerForm) => {
    createWorker(data);
    if (isSuccess || isError) {
      setOpen(false);
    }
  };

  const workerFilterOptions: FilterOption[] = [
    { key: 'q', label: 'Search', type: 'search' },
    { key: 'title', label: 'Job Title', type: 'search' },
    { key: 'hasPhoto', label: 'Has Photo', type: 'boolean' },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['ACTIVE', 'INACTIVE', 'PENDING', 'REJECTED'],
    },
    {
      key: 'verification',
      label: 'Verification',
      type: 'select',
      options: ['PENDING', 'APPROVED', 'REJECTED'],
    },
  ];

  const statusFilterPills: {
    id: 'ACTIVE' | 'ON_LEAVE' | 'PENDING';
    label: string;
    apiStatus: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  }[] = [
    { id: 'ACTIVE', label: 'Active', apiStatus: 'ACTIVE' },
    { id: 'ON_LEAVE', label: 'On Leave', apiStatus: 'INACTIVE' },
    { id: 'PENDING', label: 'Pending', apiStatus: 'PENDING' },
  ];

  const selectedStatusPill: 'ACTIVE' | 'ON_LEAVE' | 'PENDING' =
    workerFilters.status === 'PENDING'
      ? 'PENDING'
      : workerFilters.status === 'INACTIVE'
      ? 'ON_LEAVE'
      : 'ACTIVE';

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">
            Worker Management
          </h1>
          <p className="mt-2 text-sm text-[#6B82A8]">
            There was an error loading worker data. Please try again.
          </p>
        </div>
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-8 text-center">
          <div>
            <h3 className="text-lg font-semibold text-destructive">
              Error Loading Workers
            </h3>
            <p className="mt-2 text-[#6B82A8]">
              Worker Management data is currently unavailable.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">Worker Management</h1>
          <div className="mt-2 flex items-baseline">
            <span className="text-lg font-semibold text-[#1E5FA8]">
              {allWorkers.length}
            </span>
            <span className="ml-2 text-xs uppercase tracking-widest text-[#6B82A8]">
              Active Workers Enrolled
            </span>
          </div>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="h-auto self-start rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-white hover:bg-[#184f8c] md:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Worker
        </Button>
      </div>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-6">
          <div className="mb-4">
            <h2 className="text-xs uppercase tracking-widest text-[#6B82A8]">
              Weekly Availability
            </h2>
          </div>
          <div className="w-full" style={{ height: 200 }}>
            <ResponsiveContainer width="99%" height={200}>
              <BarChart
                data={weeklyData}
                barSize={36}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <YAxis domain={[0, 100]} hide />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6B82A8', fontSize: 12 }}
                />
                <Bar
                  dataKey="value"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                >
                  {weeklyData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.day === 'Wed' ? '#1E5FA8' : '#C7D9F0'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[12px] border border-[#D1DCF0] bg-[#F7F9FC] p-5">
            <p className="text-xs uppercase tracking-widest text-[#6B82A8]">
              Top Role
            </p>
            <p className="mt-2 text-2xl font-bold text-[#0F2240]">Pipe Fitter</p>
            <p className="mt-1 text-sm text-[#6B82A8]">342 Personnel</p>
            <div className="mt-4 space-y-2">
              {topRoles.map((roleItem) => (
                <div key={roleItem.role}>
                  <div className="mb-0.5 flex justify-between text-xs">
                    <span className="text-[#0F2240]">{roleItem.role}</span>
                    <span className="text-[#6B82A8]">{roleItem.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#E8F0FB]">
                    <div
                      className="h-1.5 rounded-full bg-[#1E5FA8]"
                      style={{ width: `${roleItem.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[12px] border border-[#D1DCF0] bg-[#F7F9FC] p-5">
            <p className="text-xs uppercase tracking-widest text-[#6B82A8]">
              Efficiency
            </p>
            <div className="my-3 flex justify-center">
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="#E8F0FB"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="#1E5FA8"
                  strokeWidth="8"
                  strokeDasharray={`${ringFilled} ${ringCircumference}`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
                <text
                  x="50"
                  y="54"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="bold"
                  fill="#0F2240"
                >
                  94.2%
                </text>
              </svg>
            </div>
            <div className="mt-2 flex justify-between text-xs">
              <div className="text-center">
                <div className="font-semibold text-[#0F2240]">98%</div>
                <div className="text-[#6B82A8]">On Time</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-[#0F2240]">2.1%</div>
                <div className="text-[#6B82A8]">Absent</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-[#0F2240]">3%</div>
                <div className="text-[#6B82A8]">vs last mo.</div>
              </div>
            </div>
            <p className="mt-1 text-sm text-[#6B82A8]">Last 30 days avg.</p>
          </div>
        </div>
      </section>

      <section className="rounded-[12px] border border-[#D1DCF0] bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAllFilters((prev) => !prev)}
              className="h-auto rounded-full border-[#D1DCF0] px-4 py-1.5 text-sm text-[#0F2240] hover:bg-[#F7F9FC]"
            >
              <Filter className="mr-2 h-4 w-4 text-[#6B82A8]" />
              All Filters
            </Button>
            {statusFilterPills.map((pill) => {
              const isActive = selectedStatusPill === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setCurrentPage(1);
                    setWorkerFilters({
                      ...workerFilters,
                      status: pill.apiStatus,
                    });
                  }}
                  className={
                    isActive
                      ? `${pillBaseClass} bg-[#1E5FA8] text-white`
                      : `${pillBaseClass} border border-[#D1DCF0] bg-white text-[#6B82A8] hover:bg-[#F7F9FC]`
                  }
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="worker-sort" className="text-sm text-[#6B82A8]">
              Sort by:
            </label>
            <select
              id="worker-sort"
              value={sortBy}
              onChange={(event) => {
                setCurrentPage(1);
                setSortBy(event.target.value);
              }}
              className="rounded-lg border border-[#D1DCF0] bg-white px-3 py-2 text-sm text-[#0F2240] outline-none focus:ring-2 focus:ring-[#C7D9F0]"
            >
              <option value="recent">Recently Added</option>
              <option value="name">Name (A-Z)</option>
              <option value="experience">Most Experienced</option>
            </select>
          </div>
        </div>

        {showAllFilters && (
          <div className="mt-4 border-t border-[#D1DCF0] pt-4">
            <GenericFiltersUI<WorkerFilters>
              filters={workerFilters}
              onFiltersChange={(nextFilters) => {
                setCurrentPage(1);
                setWorkerFilters(nextFilters);
              }}
              onClearFilters={() => {
                setCurrentPage(1);
                setWorkerFilters({});
              }}
              filterOptions={workerFilterOptions}
            />
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#D1DCF0]">
                {[
                  'Worker',
                  'Professional Role',
                  'Skills',
                  'Experience',
                  'Availability',
                  '',
                ].map((header) => (
                  <th
                    key={header || 'chevron'}
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#6B82A8]">
                    Loading workers...
                  </td>
                </tr>
              )}
              {!isLoading && paginatedWorkers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#6B82A8]">
                    No workers found.
                  </td>
                </tr>
              )}
              {!isLoading &&
                paginatedWorkers.map((worker) => {
                  const workerName = getWorkerName(worker);
                  const workerEmail = getWorkerEmail(worker);
                  const role = getWorkerRole(worker);
                  const skills = getWorkerSkills(worker);
                  const experience = formatExperience(getWorkerExperience(worker));
                  const availabilityScore = getAvailabilityScore(worker);
                  const filledSegments = Math.max(
                    0,
                    Math.min(
                      BAR_SEGMENTS,
                      Math.round((availabilityScore / 100) * BAR_SEGMENTS)
                    )
                  );

                  return (
                    <tr
                      key={worker.id}
                      onClick={() => setSelectedWorker(worker)}
                      className="cursor-pointer border-b border-[#F0F4FA] hover:bg-[#F7F9FC]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
                            style={{
                              backgroundColor:
                                avatarPalette[getHash(workerName) % avatarPalette.length],
                            }}
                          >
                            {getInitials(workerName)}
                          </div>
                          <div>
                            <p className="font-medium text-[#0F2240]">{workerName}</p>
                            <p className="text-sm text-[#6B82A8]">{workerEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#0F2240]">{role}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          {skills.slice(0, 2).map((skill) => (
                            <span
                              key={`${worker.id}-${skill}`}
                              className="rounded-full border border-[#D1DCF0] bg-[#F0F4FA] px-2.5 py-1 text-xs text-[#1E5FA8]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#0F2240]">{experience}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-end gap-0.5">
                          {Array.from({ length: BAR_SEGMENTS }).map((_, index) => (
                            <div
                              key={`${worker.id}-availability-${index}`}
                              style={{ width: 10, height: 16, borderRadius: 3 }}
                              className={
                                index < filledSegments ? 'bg-[#1E5FA8]' : 'bg-[#D1DCF0]'
                              }
                            />
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedWorker(worker);
                          }}
                          className="text-[#6B82A8] transition-colors hover:text-[#1E5FA8]"
                          aria-label={`Open details for ${workerName}`}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-[#6B82A8]">
            Showing {startIndex} to {endIndex} of {sortedWorkers.length} workers
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={safeCurrentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {getPaginationRange(safeCurrentPage, totalPages).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={
                  page === safeCurrentPage
                    ? 'h-8 w-8 rounded-lg bg-[#1E5FA8] text-sm text-white'
                    : 'h-8 w-8 rounded-lg text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]'
                }
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                setCurrentPage(Math.min(totalPages, safeCurrentPage + 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={safeCurrentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-6">
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-lg bg-[#F0F4FA] p-2 text-[#1E5FA8]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h3 className="font-semibold text-[#0F2240]">Certification Status</h3>
          </div>
          <p className="text-sm text-[#6B82A8]">
            92% of active workers have completed their annual safety renewal. 42
            pending reviews this week.
          </p>
        </div>
        <div className="rounded-[12px] bg-[#0F2240] p-6">
          <h3 className="text-xl font-bold text-white">Resource Planning</h3>
          <p className="mt-3 text-sm text-white/70">
            Our data suggests hiring more specialists in key trades to meet
            upcoming project demand.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-5 rounded-lg border border-white/40 bg-transparent px-4 py-2 text-sm text-white hover:bg-white/10 hover:text-white"
          >
            REVIEW PROJECTIONS
          </Button>
        </div>
      </section>

      <WorkerDetails
        worker={selectedWorker}
        open={!!selectedWorker}
        onClose={() => setSelectedWorker(null)}
      />

      <RegisterWorkerDialog
        open={open}
        onOpenChange={handleCloseModal}
        onSubmit={handleSubmit}
        isSubmitting={false}
        isCreate={true}
        workerId=""
      />
    </div>
  );
}

function getPaginationRange(currentPage: number, totalPages: number): number[] {
  const visiblePages = 5;
  let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
  let endPage = Math.min(startPage + visiblePages - 1, totalPages);

  if (endPage - startPage + 1 < visiblePages) {
    startPage = Math.max(endPage - visiblePages + 1, 1);
  }

  return Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index
  );
}

function getWorkerName(worker: WorkerEntity): string {
  const dynamicWorker = worker as WorkerEntity & Record<string, unknown>;
  const nameCandidate =
    worker.user?.fullName ??
    (typeof dynamicWorker.fullName === 'string' ? dynamicWorker.fullName : null) ??
    (typeof dynamicWorker.name === 'string' ? dynamicWorker.name : null);

  return nameCandidate?.trim() || 'Unknown Worker';
}

function getWorkerEmail(worker: WorkerEntity): string {
  const dynamicWorker = worker as WorkerEntity & Record<string, unknown>;
  const emailCandidate =
    worker.user?.email ??
    (typeof dynamicWorker.email === 'string' ? dynamicWorker.email : null);

  return emailCandidate?.trim() || 'No email provided';
}

function getWorkerRole(worker: WorkerEntity): string {
  const dynamicWorker = worker as WorkerEntity & Record<string, unknown>;
  const roleCandidate =
    (typeof dynamicWorker.trade === 'string' ? dynamicWorker.trade : null) ??
    (typeof dynamicWorker.role === 'string' ? dynamicWorker.role : null) ??
    (typeof dynamicWorker.profession === 'string'
      ? dynamicWorker.profession
      : null) ??
    worker.professionalRole;

  return roleCandidate?.trim() || 'Worker';
}

function getWorkerSkills(worker: WorkerEntity): string[] {
  if (Array.isArray(worker.skills) && worker.skills.length > 0) {
    return worker.skills;
  }

  return [getWorkerRole(worker)];
}

function getWorkerExperience(worker: WorkerEntity): number | string | null {
  const dynamicWorker = worker as WorkerEntity & Record<string, unknown>;
  const yearsOfExperience = dynamicWorker.yearsOfExperience;

  if (
    typeof yearsOfExperience === 'number' ||
    typeof yearsOfExperience === 'string'
  ) {
    return yearsOfExperience;
  }

  if (typeof worker.experience === 'number' || typeof worker.experience === 'string') {
    return worker.experience;
  }

  if (
    typeof dynamicWorker.experience === 'number' ||
    typeof dynamicWorker.experience === 'string'
  ) {
    return dynamicWorker.experience;
  }

  return null;
}

function formatExperience(experience: number | string | null): string {
  if (experience === null || experience === undefined) {
    return '—';
  }

  if (typeof experience === 'number' && Number.isFinite(experience)) {
    return `${experience} Years`;
  }

  const rawValue = String(experience).trim();
  if (!rawValue) {
    return '—';
  }

  const numericValue = Number(rawValue);
  if (Number.isNaN(numericValue)) {
    return '—';
  }

  return `${rawValue} Years`;
}

function getExperienceYears(worker: WorkerEntity): number {
  const experience = getWorkerExperience(worker);

  if (typeof experience === 'number') {
    return experience;
  }

  if (typeof experience === 'string') {
    const parsed = Number.parseFloat(experience);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  return 0;
}

function getAvailabilityScore(worker: WorkerEntity): number {
  const dynamicWorker = worker as WorkerEntity & Record<string, unknown>;
  const directAvailability = dynamicWorker.availability;
  const directAvailabilityScore = dynamicWorker.availabilityScore;

  if (typeof directAvailability === 'number') {
    return clampPercentage(directAvailability);
  }

  if (typeof directAvailabilityScore === 'number') {
    return clampPercentage(directAvailabilityScore);
  }

  if (
    worker.availability &&
    typeof worker.availability === 'object' &&
    worker.availability.days &&
    typeof worker.availability.days === 'object'
  ) {
    const days = Object.values(worker.availability.days);
    const availableCount = days.filter(Boolean).length;
    return clampPercentage((availableCount / 7) * 100);
  }

  return 50;
}

function clampPercentage(value: number): number {
  return Math.min(100, Math.max(0, value));
}

function getHash(value: string): number {
  return value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'WK';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function getCreatedAtTimestamp(worker: WorkerEntity): number {
  const candidate = worker.user?.createdAt;

  if (!candidate) {
    return 0;
  }

  const parsed = Date.parse(candidate);
  return Number.isNaN(parsed) ? 0 : parsed;
}
