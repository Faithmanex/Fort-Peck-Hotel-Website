import React, { useState } from 'react';
import {
  Room,
  RoomStatus,
  Guest,
  Reservation,
  MaintenanceRequest,
} from '../types/hotel';
import {
  CheckCircle2,
  Sparkles,
  Wrench,
  Search,
  User,
  Clock,
  Info,
  LayoutGrid,
  Image as ImageIcon,
} from 'lucide-react';
import { ROOM_IMAGES } from '../data/roomImages';

interface RoomStatusTrackerProps {
  rooms: Room[];
  guests: Guest[];
  reservations: Reservation[];
  maintenanceRequests: MaintenanceRequest[];
  onUpdateRoomStatus: (roomId: string, newStatus: RoomStatus, notes?: string) => void;
  onOpenReportIssueForRoom: (room: Room) => void;
}

export const RoomStatusTracker: React.FC<RoomStatusTrackerProps> = ({
  rooms,
  guests,
  reservations,
  maintenanceRequests,
  onUpdateRoomStatus,
  onOpenReportIssueForRoom,
}) => {
  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'catalog'>('grid');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const filteredRooms = rooms.filter((room) => {
    if (selectedFloor !== 'all' && room.floor !== selectedFloor) return false;
    if (statusFilter !== 'all') {
      if (
        statusFilter === 'needs_cleaning' &&
        (room.status === 'needs_cleaning' || room.status === 'cleaning_in_progress')
      ) {
        // match both cleaning states
      } else if (room.status !== statusFilter) {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesNum = room.number.toLowerCase().includes(q);
      const matchesType = room.typeName.toLowerCase().includes(q);
      const matchesBath = room.bathStyle.toLowerCase().includes(q);
      const guest = guests.find((g) => g.id === room.currentGuestId);
      const matchesGuest = guest?.fullName.toLowerCase().includes(q);
      if (!matchesNum && !matchesType && !matchesBath && !matchesGuest) return false;
    }
    return true;
  });

  const availableCount = rooms.filter((r) => r.status === 'available').length;
  const needsCleaningCount = rooms.filter(
    (r) => r.status === 'needs_cleaning' || r.status === 'cleaning_in_progress'
  ).length;
  const occupiedCount = rooms.filter((r) => r.status === 'occupied').length;
  const maintenanceCount = rooms.filter((r) => r.status === 'maintenance').length;

  return (
    <div className="space-y-5">
      {/* Header & Compact Legend */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-semibold text-[#1B362D] tracking-tight">
            Room Status Tracker
          </h2>
          <p className="text-xs text-[#6B6155] mt-0.5">
            Only rooms marked <strong className="text-emerald-700 font-semibold">Available</strong>{' '}
            can be assigned or booked live. Click any room number for photos and details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C554B]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
            <span>Available ({availableCount})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
            <span>Needs Cleaning ({needsCleaningCount})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#8A7D6D] inline-block" />
            <span>Occupied ({occupiedCount})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-600 inline-block" />
            <span>Maintenance ({maintenanceCount})</span>
          </span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-[#E2DDD1] rounded-xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'all' as const, label: 'All 24 Rooms' },
            { id: 1 as const, label: 'Floor 1 (101–112)' },
            { id: 2 as const, label: 'Floor 2 (201–212)' },
          ].map((fl) => (
            <button
              key={String(fl.id)}
              type="button"
              onClick={() => setSelectedFloor(fl.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedFloor === fl.id
                  ? 'bg-[#1B362D] text-[#F7F4EE]'
                  : 'text-[#5C554B] hover:text-[#1B362D] hover:bg-[#F6F3EC]'
              }`}
            >
              {fl.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center bg-[#FAF8F4] border border-[#E2DDD1] rounded-lg p-0.5"
            role="group"
            aria-label="Room display layout"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-white text-[#1B362D] font-semibold shadow-xs'
                  : 'text-[#6B6155] hover:text-[#1B362D]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              className={`px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'catalog'
                  ? 'bg-white text-[#1B362D] font-semibold shadow-xs'
                  : 'text-[#6B6155] hover:text-[#1B362D]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Photos</span>
            </button>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#FAF8F4] border border-[#E2DDD1] text-[#1F1D1A] rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#1B362D]"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="needs_cleaning">Needs Cleaning</option>
            <option value="cleaning_in_progress">Cleaning in Progress</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance OOO</option>
          </select>

          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-[#8A7D6D] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Room #, tub, guest..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#FAF8F4] border border-[#E2DDD1] text-[#1F1D1A] rounded-lg pl-8 pr-3 py-1.5 text-xs placeholder:text-[#8A7D6D] focus:outline-none focus:border-[#1B362D] focus:bg-white w-full sm:w-44"
            />
          </div>
        </div>
      </div>

      {/* 24-Room Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredRooms.map((room) => {
          const currentGuest = guests.find((g) => g.id === room.currentGuestId);
          const activeRes = reservations.find(
            (r) => r.assignedRoomId === room.id && r.status === 'confirmed'
          );
          const incomingGuest = activeRes ? guests.find((g) => g.id === activeRes.guestId) : null;
          const activeTicket = maintenanceRequests.find(
            (m) =>
              m.id === room.activeMaintenanceTicketId ||
              (m.roomId === room.id && (m.status === 'open' || m.status === 'in_progress'))
          );

          const isAvailable = room.status === 'available';
          const needsCleaning = room.status === 'needs_cleaning';
          const isCleaningInProgress = room.status === 'cleaning_in_progress';
          const isOccupied = room.status === 'occupied';
          const isMaintenance = room.status === 'maintenance';

          let cardClass = 'border-[#E2DDD1] bg-white hover:border-[#CFC6B4]';
          let statusLabel = 'Available';
          let statusTextColor = 'text-emerald-700';
          let statusDotColor = 'bg-emerald-600';

          if (isAvailable) {
            cardClass = 'border-emerald-200 bg-white hover:border-emerald-400';
            statusLabel = 'Available';
            statusTextColor = 'text-emerald-700';
            statusDotColor = 'bg-emerald-600';
          } else if (needsCleaning) {
            cardClass = 'border-amber-300 bg-[#FFFDF8] hover:border-amber-500';
            statusLabel = 'Needs Cleaning';
            statusTextColor = 'text-amber-800';
            statusDotColor = 'bg-amber-500';
          } else if (isCleaningInProgress) {
            cardClass = 'border-sky-200 bg-white hover:border-sky-400';
            statusLabel = 'In Progress';
            statusTextColor = 'text-sky-700';
            statusDotColor = 'bg-sky-500';
          } else if (isOccupied) {
            cardClass = 'border-[#E2DDD1] bg-[#FAF8F4] hover:border-[#CFC6B4]';
            statusLabel = 'Occupied';
            statusTextColor = 'text-[#6B6155]';
            statusDotColor = 'bg-[#8A7D6D]';
          } else if (isMaintenance) {
            cardClass = 'border-rose-200 bg-[#FFF9F9] hover:border-rose-400';
            statusLabel = 'Out of Order';
            statusTextColor = 'text-rose-700';
            statusDotColor = 'bg-rose-600';
          }

          const roomImg = ROOM_IMAGES[room.type];

          return (
            <div
              key={room.id}
              className={`border rounded-xl overflow-hidden transition-colors flex flex-col justify-between group ${cardClass}`}
            >
              <div>
                {viewMode === 'catalog' && (
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className="relative block w-full aspect-[16/10] bg-[#EFEAE0] overflow-hidden text-left border-b border-[#E2DDD1]"
                  >
                    <img
                      src={roomImg.src}
                      alt={`Room ${room.number} — ${roomImg.alt}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>
                )}

                <div className="p-3.5 pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRoom(room)}
                      className="text-left flex items-baseline gap-2"
                    >
                      <span className="font-serif font-bold text-lg text-[#1B362D] group-hover:text-[#9A6B3F] transition-colors">
                        {room.number}
                      </span>
                      <span className="text-[11px] text-[#7D7366] font-mono tabular-nums">
                        Fl {room.floor}
                      </span>
                    </button>

                    <span
                      className={`text-[11px] font-semibold flex items-center gap-1.5 ${statusTextColor}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDotColor}`} />
                      <span>{statusLabel}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <div className="text-xs text-[#1F1D1A] font-medium truncate">
                      {room.typeName}
                    </div>
                    <span className="font-mono text-[11px] text-[#7D7366] tabular-nums shrink-0">
                      ${room.baseRate}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#7D7366] truncate mt-0.5">
                    {room.bedType} · {room.bathStyle}
                  </div>

                  {isOccupied && currentGuest && (
                    <div className="mt-2.5 pt-2 border-t border-[#ECE7DC] text-[11px] text-[#3D3831] flex items-center gap-1.5 truncate">
                      <User className="w-3 h-3 text-[#8A7D6D] shrink-0" />
                      <span className="truncate font-medium">{currentGuest.fullName}</span>
                    </div>
                  )}

                  {activeRes && incomingGuest && !isOccupied && (
                    <div className="mt-2.5 pt-2 border-t border-[#ECE7DC] text-[11px] text-[#9A6B3F] flex items-center gap-1.5 truncate">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span className="truncate font-medium">
                        Arriving: {incomingGuest.fullName}
                      </span>
                    </div>
                  )}

                  {activeTicket && (
                    <div className="mt-2.5 pt-2 border-t border-rose-200/70 text-[11px] text-rose-700 flex items-start gap-1.5">
                      <Wrench className="w-3 h-3 shrink-0 mt-0.5" />
                      <span className="truncate">
                        {activeTicket.ticketNumber}: {activeTicket.title}
                      </span>
                    </div>
                  )}

                  {room.lastCleanedTime && !isOccupied && !activeTicket && (
                    <div className="mt-2 text-[10px] text-[#8A7D6D] truncate">
                      Cleaned: {room.lastCleanedTime}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Footer */}
              <div className="mt-3 mx-3.5 mb-3.5 pt-2.5 border-t border-[#EFEAE0] flex items-center justify-between gap-2 text-[11px]">
                {needsCleaning || isCleaningInProgress ? (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRoomStatus(
                        room.id,
                        'available',
                        'Cleaned & inspected by Housekeeping'
                      )
                    }
                    className="w-full py-1.5 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Available</span>
                  </button>
                ) : isAvailable ? (
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Ready
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateRoomStatus(room.id, 'needs_cleaning', 'Marked for housekeeping')
                        }
                        className="text-[#6B6155] hover:text-amber-700 transition-colors"
                      >
                        Needs Cleaning
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenReportIssueForRoom(room)}
                        className="text-[#6B6155] hover:text-[#1B362D] transition-colors"
                      >
                        Issue
                      </button>
                    </div>
                  </div>
                ) : isMaintenance ? (
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-medium transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Info className="w-3.5 h-3.5 text-rose-600" />
                    <span>Inspect Lock</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between w-full text-[11px] text-[#7D7366]">
                    <span>In-House</span>
                    <button
                      type="button"
                      onClick={() => onOpenReportIssueForRoom(room)}
                      className="text-[#5C554B] hover:text-[#1B362D] transition-colors flex items-center gap-1"
                    >
                      <Wrench className="w-3 h-3" />
                      <span>Report Issue</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredRooms.length === 0 && (
        <div className="text-center py-12 border border-[#E2DDD1] rounded-xl bg-white text-[#7D7366] text-sm">
          No rooms match your selected floor or filter criteria.
        </div>
      )}

      {/* Room Detail Modal */}
      {selectedRoom && (
        <div
          className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedRoom(null)}
        >
          <div
            className="bg-white border border-[#DDD6C8] rounded-xl max-w-lg w-full overflow-hidden shadow-2xl max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#EFEAE0] overflow-hidden border-b border-[#E2DDD1]">
              <img
                src={ROOM_IMAGES[selectedRoom.type].src}
                alt={`Room ${selectedRoom.number} — ${ROOM_IMAGES[selectedRoom.type].alt}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                aria-label="Close room inspection modal"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#1F1D1A] hover:bg-white flex items-center justify-center text-sm shadow-sm transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-serif font-semibold text-[#1B362D]">
                    Room {selectedRoom.number}
                  </h3>
                  <span className="text-xs font-mono text-[#7D7366]">
                    Floor {selectedRoom.floor} · {selectedRoom.wing}
                  </span>
                </div>
                <p className="text-xs text-[#9A6B3F] font-medium mt-0.5">
                  {selectedRoom.typeName} · {ROOM_IMAGES[selectedRoom.type].sqFt}
                </p>
                <p className="text-xs text-[#5C554B] leading-relaxed mt-2">
                  {ROOM_IMAGES[selectedRoom.type].caption}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-[#FAF8F4] p-3.5 rounded-lg border border-[#E2DDD1] text-xs text-[#3D3831]">
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Current Status</span>
                  <span className="font-semibold text-[#1B362D] capitalize">
                    {selectedRoom.status.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Nightly Rate</span>
                  <span className="font-mono text-[#1F1D1A] tabular-nums font-semibold">
                    ${selectedRoom.baseRate} / night
                  </span>
                </div>
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Bedding &amp; Bath</span>
                  <span>
                    {selectedRoom.bedType} · {selectedRoom.bathStyle}
                  </span>
                </div>
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Last Serviced</span>
                  <span>{selectedRoom.lastCleanedTime || 'Pending turnover'}</span>
                </div>
              </div>

              {selectedRoom.maintenanceNote && (
                <div className="bg-rose-50 border border-rose-200 p-3 rounded-lg text-xs text-rose-800">
                  <span className="font-semibold block text-[11px] mb-0.5">Maintenance Note</span>
                  {selectedRoom.maintenanceNote}
                </div>
              )}

              <div className="text-xs">
                <span className="text-[#7D7366] block text-[11px] mb-1">Heritage Attributes</span>
                <p className="text-[#3D3831]">
                  {selectedRoom.features.map((f) => f.replace(/_/g, ' ')).join(' · ')}
                </p>
              </div>

              <div className="pt-3 border-t border-[#ECE7DC] space-y-2 text-xs">
                <span className="text-[#6B6155] block text-[11px] font-medium">
                  Update Room Status
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateRoomStatus(selectedRoom.id, 'available', 'Inspection cleared');
                      setSelectedRoom(null);
                    }}
                    className="py-2 px-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors"
                  >
                    Mark Available
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateRoomStatus(selectedRoom.id, 'needs_cleaning', 'Needs turnover');
                      setSelectedRoom(null);
                    }}
                    className="py-2 px-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-semibold transition-colors"
                  >
                    Needs Cleaning
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenReportIssueForRoom(selectedRoom);
                      setSelectedRoom(null);
                    }}
                    className="py-2 px-2 rounded-lg bg-[#FAF8F4] hover:bg-[#EFEAE0] text-[#1B362D] border border-[#D8D0C0] font-medium transition-colors"
                  >
                    Log Issue
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
