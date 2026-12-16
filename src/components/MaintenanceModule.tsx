import React, { useState, useEffect } from 'react';
import {
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceRequest,
  MaintenanceStaff,
  MaintenanceStatus,
  Room,
} from '../types/hotel';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import {
  Wrench,
  AlertTriangle,
  Clock,
  Plus,
  User,
  MapPin,
  Building,
  Check,
} from 'lucide-react';

interface MaintenanceModuleProps {
  maintenanceRequests: MaintenanceRequest[];
  staff: MaintenanceStaff[];
  rooms: Room[];
  onAddRequest: (
    request: Omit<MaintenanceRequest, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt'>
  ) => void;
  onUpdateStatus: (
    ticketId: string,
    newStatus: MaintenanceStatus,
    resolutionNotes?: string,
    releaseRoomStatus?: 'available' | 'needs_cleaning'
  ) => void;
  onAssignStaff: (ticketId: string, staffId: string, staffName: string) => void;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  preselectedRoom?: Room | null;
}

const CATEGORY_LABELS: Record<MaintenanceCategory, string> = {
  hvac_radiator: 'Steam Radiator / Heating',
  plumbing_tub: 'Clawfoot Tub / Plumbing',
  electrical_lighting: 'Lighting & Electrical',
  lock_brass_key: 'Brass Mortise Lock & Key',
  woodwork_porch: 'Timber, Windows & Porch',
  housekeeping_spill: 'Sanitary Cleanup',
  other: 'General Facilities',
};

export const MaintenanceModule: React.FC<MaintenanceModuleProps> = ({
  maintenanceRequests,
  staff,
  rooms,
  onAddRequest,
  onUpdateStatus,
  onAssignStaff,
  isCreateModalOpen,
  setIsCreateModalOpen,
  preselectedRoom,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationType, setLocationType] = useState<'room' | 'area'>('room');
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    preselectedRoom?.id || rooms[0]?.id || ''
  );
  const [selectedArea, setSelectedArea] = useState<string>(HOTEL_PROFILE.publicAreas[0]);
  const [category, setCategory] = useState<MaintenanceCategory>('hvac_radiator');
  const [priority, setPriority] = useState<MaintenancePriority>('medium');
  const [submitterRole, setSubmitterRole] = useState<'staff' | 'guest'>('staff');
  const [submitterName, setSubmitterName] = useState('Front Desk Clerk');
  const [assignedStaffId, setAssignedStaffId] = useState<string>(staff[0]?.id || '');
  const [blocksRoom, setBlocksRoom] = useState<boolean>(true);

  const [resolvingTicketId, setResolvingTicketId] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [releaseRoomStatus, setReleaseRoomStatus] = useState<'available' | 'needs_cleaning'>(
    'available'
  );

  useEffect(() => {
    if (preselectedRoom) {
      setLocationType('room');
      setSelectedRoomId(preselectedRoom.id);
    }
  }, [preselectedRoom]);

  const filteredRequests = maintenanceRequests.filter((req) => {
    if (statusFilter === 'active') {
      if (req.status !== 'open' && req.status !== 'in_progress') return false;
    } else if (statusFilter !== 'all' && req.status !== statusFilter) {
      return false;
    }
    if (priorityFilter !== 'all' && req.priority !== priorityFilter) return false;
    return true;
  });

  const handleSubmitNewRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const assigned = staff.find((s) => s.id === assignedStaffId);
    const room = locationType === 'room' ? rooms.find((r) => r.id === selectedRoomId) : undefined;

    onAddRequest({
      title: title.trim(),
      description: description.trim(),
      locationType,
      roomId: room?.id,
      roomNumber: room?.number,
      areaName: locationType === 'area' ? selectedArea : undefined,
      category,
      priority,
      status: 'open',
      submittedBy: submitterName.trim() || 'Front Desk Clerk',
      submittedByRole: submitterRole,
      assignedStaffId: assigned?.id,
      assignedStaffName: assigned?.name,
      blocksRoomOccupancy:
        locationType === 'room' && (priority === 'critical' || priority === 'high' || blocksRoom),
    });

    setTitle('');
    setDescription('');
    setIsCreateModalOpen(false);
  };

  const handleConfirmResolution = () => {
    if (!resolvingTicketId) return;
    onUpdateStatus(
      resolvingTicketId,
      'resolved',
      resolutionNotes || 'Repair completed and verified by Fort Peck Hotel maintenance.',
      releaseRoomStatus
    );
    setResolvingTicketId(null);
    setResolutionNotes('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-semibold text-[#1B362D] tracking-tight">
            Maintenance &amp; Work Orders
          </h2>
          <p className="text-xs text-[#6B6155] mt-0.5">
            Track guest reports and staff work orders across rooms and chalet grounds.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] hover:bg-[#142821] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Work Order</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2DDD1] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'active', label: 'Active' },
            { id: 'open', label: 'Open' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'resolved', label: 'Resolved' },
            { id: 'all', label: 'All' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === item.id
                  ? 'bg-[#1B362D] text-[#F7F4EE]'
                  : 'text-[#5C554B] hover:text-[#1B362D] hover:bg-[#F6F3EC]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[#7D7366] text-[11px] shrink-0">Urgency:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[#FAF8F4] border border-[#E2DDD1] text-[#1F1D1A] rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#1B362D]"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Tickets */}
      <div className="space-y-3">
        {filteredRequests.map((req) => {
          const isCritical = req.priority === 'critical';
          const isHigh = req.priority === 'high';
          const isResolved = req.status === 'resolved';
          const isInProgress = req.status === 'in_progress';

          let priorityColor = 'text-[#6B6155]';
          if (isCritical) priorityColor = 'text-rose-700 font-semibold';
          else if (isHigh) priorityColor = 'text-amber-700 font-semibold';
          else if (req.priority === 'medium') priorityColor = 'text-[#9A6B3F] font-medium';

          return (
            <div
              key={req.id}
              className={`border rounded-xl p-4 bg-white transition-colors ${
                isCritical && !isResolved
                  ? 'border-rose-300 bg-[#FFFDFD]'
                  : 'border-[#E2DDD1] hover:border-[#CFC6B4]'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#1B362D] tabular-nums">
                      {req.ticketNumber}
                    </span>
                    <span className="text-[#CFC6B4]" aria-hidden="true">·</span>

                    <span className="flex items-center gap-1 text-[#1F1D1A] font-medium">
                      {req.locationType === 'room' ? (
                        <>
                          <MapPin className="w-3.5 h-3.5 text-[#8A7D6D]" />
                          <span>Room {req.roomNumber}</span>
                        </>
                      ) : (
                        <>
                          <Building className="w-3.5 h-3.5 text-[#8A7D6D]" />
                          <span>{req.areaName}</span>
                        </>
                      )}
                    </span>

                    <span className="text-[#CFC6B4]" aria-hidden="true">·</span>
                    <span className="text-[#6B6155]">
                      {CATEGORY_LABELS[req.category] || req.category}
                    </span>

                    <span className="text-[#CFC6B4]" aria-hidden="true">·</span>
                    <span className={`capitalize ${priorityColor}`}>{req.priority} urgency</span>

                    {req.blocksRoomOccupancy && !isResolved && (
                      <>
                        <span className="text-[#CFC6B4]" aria-hidden="true">·</span>
                        <span className="text-rose-700 flex items-center gap-1 font-medium">
                          <AlertTriangle className="w-3 h-3" />
                          Room OOO
                        </span>
                      </>
                    )}
                  </div>

                  <h4 className="text-base font-semibold text-[#1F1D1A]">{req.title}</h4>

                  <p className="text-xs text-[#4A453D] leading-relaxed max-w-3xl">
                    {req.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7D7366] pt-1">
                    <span>
                      Submitted by{' '}
                      <strong className="text-[#3D3831] font-medium">{req.submittedBy}</strong> (
                      {req.submittedByRole})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{req.createdAt}</span>
                    {req.resolvedAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-mono tabular-nums">
                          Resolved {req.resolvedAt}
                        </span>
                      </>
                    )}
                  </div>

                  {req.resolutionNotes && (
                    <div className="mt-2 text-xs bg-[#FAF8F4] p-2.5 rounded-lg border border-[#ECE7DC] text-[#3D3831]">
                      <span className="text-[#7D7366] font-medium block text-[11px]">
                        Resolution Notes
                      </span>
                      {req.resolutionNotes}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#ECE7DC] shrink-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[#7D7366]">Status:</span>
                    <span
                      className={`font-semibold capitalize ${
                        isResolved
                          ? 'text-emerald-700'
                          : isInProgress
                          ? 'text-sky-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {req.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs">
                    <User className="w-3.5 h-3.5 text-[#8A7D6D]" />
                    <select
                      value={req.assignedStaffId || ''}
                      onChange={(e) => {
                        const member = staff.find((s) => s.id === e.target.value);
                        if (member) onAssignStaff(req.id, member.id, member.name);
                      }}
                      className="bg-[#FAF8F4] border border-[#E2DDD1] text-[#1F1D1A] rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#1B362D]"
                    >
                      <option value="">Unassigned — Select Staff</option>
                      {staff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    {req.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(req.id, 'in_progress')}
                        className="px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors flex items-center gap-1 whitespace-nowrap"
                      >
                        <Clock className="w-3 h-3 text-sky-700" />
                        <span>Start Work</span>
                      </button>
                    )}

                    {req.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => {
                          setResolvingTicketId(req.id);
                          setResolutionNotes('');
                          setReleaseRoomStatus('available');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark Resolved</span>
                      </button>
                    )}

                    {isResolved && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(req.id, 'open')}
                        className="px-2.5 py-1 text-xs text-[#6B6155] hover:text-[#1B362D]"
                      >
                        Re-Open
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredRequests.length === 0 && (
          <div className="text-center py-12 border border-[#E2DDD1] rounded-xl bg-white text-[#7D7366] text-sm">
            No maintenance work orders match this filter.
          </div>
        )}
      </div>

      {/* Maintenance Staff Roster */}
      <div className="pt-4">
        <h3 className="text-sm font-semibold text-[#1B362D] mb-3 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-[#9A6B3F]" />
          <span>On-Site Engineering Roster</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {staff.map((member) => {
            const activeTickets = maintenanceRequests.filter(
              (r) => r.assignedStaffId === member.id && r.status !== 'resolved'
            ).length;

            return (
              <div
                key={member.id}
                className="bg-white border border-[#E2DDD1] p-3.5 rounded-xl text-xs space-y-1"
              >
                <div className="font-semibold text-[#1F1D1A]">{member.name}</div>
                <div className="text-[#6B6155] text-[11px]">{member.role}</div>
                <div className="text-[#7D7366] text-[11px]">{member.specialty}</div>
                <div className="pt-2 border-t border-[#EFEAE0] flex items-center justify-between text-[11px]">
                  <span className="text-[#7D7366]">{member.shift} Shift</span>
                  <span className="font-mono tabular-nums text-[#1B362D] font-semibold">
                    {activeTickets} active
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CREATE WORK ORDER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDD6C8] rounded-xl max-w-xl w-full p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-start justify-between pb-3 border-b border-[#ECE7DC]">
              <div>
                <h3 className="text-xl font-serif font-semibold text-[#1B362D]">
                  New Maintenance Work Order
                </h3>
                <p className="text-xs text-[#6B6155] mt-0.5">
                  Log a room or property maintenance issue for on-site engineering.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-[#6B6155] hover:text-[#1F1D1A] text-lg leading-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitNewRequest} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Issue Summary *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clawfoot tub drain slow, Front porch railing loose"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#4A453D] font-medium mb-1">Location Type</label>
                  <div className="flex bg-[#FAF8F4] border border-[#E2DDD1] rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setLocationType('room')}
                      className={`flex-1 py-1.5 rounded-md text-center transition-colors ${
                        locationType === 'room'
                          ? 'bg-[#1B362D] text-[#F7F4EE] font-semibold'
                          : 'text-[#6B6155] hover:text-[#1F1D1A]'
                      }`}
                    >
                      Guest Room
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocationType('area')}
                      className={`flex-1 py-1.5 rounded-md text-center transition-colors ${
                        locationType === 'area'
                          ? 'bg-[#1B362D] text-[#F7F4EE] font-semibold'
                          : 'text-[#6B6155] hover:text-[#1F1D1A]'
                      }`}
                    >
                      Hotel Area
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[#4A453D] font-medium mb-1">
                    {locationType === 'room' ? 'Room Number' : 'Historic Area'}
                  </label>
                  {locationType === 'room' ? (
                    <select
                      value={selectedRoomId}
                      onChange={(e) => setSelectedRoomId(e.target.value)}
                      className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D]"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.number} (Fl {r.floor} · {r.typeName})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D]"
                    >
                      {HOTEL_PROFILE.publicAreas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#4A453D] font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MaintenanceCategory)}
                    className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D]"
                  >
                    {(Object.keys(CATEGORY_LABELS) as MaintenanceCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#4A453D] font-medium mb-1">Urgency</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as MaintenancePriority)}
                    className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D]"
                  >
                    <option value="low">Low (Scheduled upkeep)</option>
                    <option value="medium">Medium (Same-day attention)</option>
                    <option value="high">High (Impacts guest comfort)</option>
                    <option value="critical">Critical (Immediate / safety)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#4A453D] font-medium mb-1">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the issue, affected fixture, and access notes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D] focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#4A453D] font-medium mb-1">Submitted By</label>
                  <div className="flex gap-1.5 mb-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitterRole('staff');
                        setSubmitterName('Front Desk Clerk');
                      }}
                      className={`flex-1 py-1 rounded-md text-center border ${
                        submitterRole === 'staff'
                          ? 'bg-[#EFEAE0] border-[#D8D0C0] text-[#1B362D] font-semibold'
                          : 'border-transparent text-[#7D7366]'
                      }`}
                    >
                      Staff
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitterRole('guest');
                        setSubmitterName('Guest Report');
                      }}
                      className={`flex-1 py-1 rounded-md text-center border ${
                        submitterRole === 'guest'
                          ? 'bg-[#EFEAE0] border-[#D8D0C0] text-[#1B362D] font-semibold'
                          : 'border-transparent text-[#7D7366]'
                      }`}
                    >
                      Guest
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={submitterName}
                    onChange={(e) => setSubmitterName(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#1B362D] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[#4A453D] font-medium mb-1">
                    Assign Maintenance Staff
                  </label>
                  <select
                    value={assignedStaffId}
                    onChange={(e) => setAssignedStaffId(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D]"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {locationType === 'room' && (
                <label className="bg-[#FAF8F4] border border-[#E2DDD1] p-3 rounded-lg flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <span className="font-medium text-[#1F1D1A] block">
                      Mark Room Out-of-Order Until Resolved
                    </span>
                    <span className="text-[11px] text-[#7D7366] block">
                      Excludes room from automated assignment and live website availability.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={blocksRoom || priority === 'critical' || priority === 'high'}
                    onChange={(e) => setBlocksRoom(e.target.checked)}
                    className="w-4 h-4 accent-[#1B362D]"
                  />
                </label>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#ECE7DC]">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-[#6B6155] hover:text-[#1F1D1A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold"
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESOLUTION MODAL */}
      {resolvingTicketId && (
        <div className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDD6C8] rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div>
              <h3 className="text-lg font-serif font-semibold text-[#1B362D]">
                Resolve Maintenance Ticket
              </h3>
              <p className="text-xs text-[#6B6155] mt-0.5">
                Record work performed and select room status after repair.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Resolution Notes</label>
                <textarea
                  rows={3}
                  placeholder="Describe parts replaced or service completed..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D] focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block text-[#4A453D] font-medium mb-1">
                  If tied to a guestroom, release status to:
                </label>
                <div className="space-y-2 bg-[#FAF8F4] p-3 rounded-lg border border-[#E2DDD1]">
                  <label className="flex items-center gap-2 text-[#1F1D1A] cursor-pointer">
                    <input
                      type="radio"
                      name="releaseStatus"
                      checked={releaseRoomStatus === 'available'}
                      onChange={() => setReleaseRoomStatus('available')}
                      className="accent-emerald-700"
                    />
                    <span>
                      <strong className="text-emerald-700">Available</strong> (Ready for assignment)
                    </span>
                  </label>
                  <label className="flex items-center gap-2 text-[#1F1D1A] cursor-pointer">
                    <input
                      type="radio"
                      name="releaseStatus"
                      checked={releaseRoomStatus === 'needs_cleaning'}
                      onChange={() => setReleaseRoomStatus('needs_cleaning')}
                      className="accent-amber-600"
                    />
                    <span>
                      <strong className="text-amber-700">Needs Cleaning</strong> (Housekeeping
                      inspection first)
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#ECE7DC]">
                <button
                  type="button"
                  onClick={() => setResolvingTicketId(null)}
                  className="px-3 py-1.5 text-[#6B6155] hover:text-[#1F1D1A]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmResolution}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold"
                >
                  Confirm Resolution
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
