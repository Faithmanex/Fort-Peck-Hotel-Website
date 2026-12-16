import React, { useState } from 'react';
import { Guest, Reservation, Room } from '../types/hotel';
import { TODAY_ISO } from '../data/mockHotelData';
import {
  UserCheck,
  LogOut,
  Search,
  Sparkles,
  KeyRound,
  FileText,
  Crown,
  AlertCircle,
} from 'lucide-react';

interface FrontDeskArrivalsProps {
  reservations: Reservation[];
  guests: Guest[];
  rooms: Room[];
  onOpenCheckInModal: (reservation: Reservation) => void;
  onOpenCheckOutModal: (reservation: Reservation) => void;
  onOpenFolioModal: (reservation: Reservation) => void;
  onOpenKeyModal: (reservation: Reservation) => void;
  onOpenWalkIn: () => void;
  onNavigateToOptimizer: () => void;
}

const TIER_LABELS: Record<Guest['vipTier'], string> = {
  first_visit: 'First Visit',
  returning: 'Returning',
  heritage_club: 'Heritage Club',
  patron: 'Patron',
};

function formatShortDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${months[monthIdx] || parts[1]} ${day}`;
}

export const FrontDeskArrivals: React.FC<FrontDeskArrivalsProps> = ({
  reservations,
  guests,
  rooms,
  onOpenCheckInModal,
  onOpenCheckOutModal,
  onOpenFolioModal,
  onOpenKeyModal,
  onNavigateToOptimizer,
}) => {
  const [activeTab, setActiveTab] = useState<'arrivals' | 'in_house' | 'departures' | 'all'>(
    'arrivals'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReservations = reservations.filter((res) => {
    const guest = guests.find((g) => g.id === res.guestId);
    const room = rooms.find((r) => r.id === res.assignedRoomId);

    if (activeTab === 'arrivals') {
      if (res.status !== 'confirmed') return false;
    } else if (activeTab === 'in_house') {
      if (res.status !== 'checked_in') return false;
    } else if (activeTab === 'departures') {
      if (res.checkOutDate !== TODAY_ISO || res.status !== 'checked_in') return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = guest?.fullName.toLowerCase().includes(q);
      const matchCode = res.confirmationCode.toLowerCase().includes(q);
      const matchRoom = room?.number.toLowerCase().includes(q);
      const matchHome = guest?.hometown.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchRoom && !matchHome) return false;
    }

    return true;
  });

  const arrivalsCount = reservations.filter((r) => r.status === 'confirmed').length;
  const unassignedCount = reservations.filter(
    (r) => r.status === 'confirmed' && !r.assignedRoomId
  ).length;
  const inHouseCount = reservations.filter((r) => r.status === 'checked_in').length;
  const departuresCount = reservations.filter(
    (r) => r.checkOutDate === TODAY_ISO && r.status === 'checked_in'
  ).length;

  return (
    <div className="space-y-5">
      {/* Clean Single-Row Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-semibold text-[#1B362D] tracking-tight">
            Front Desk Ledger
          </h2>
          <p className="text-xs text-[#6B6155] mt-0.5">
            Arrivals, in-house stays, brass key tags, and check-out folios.
          </p>
        </div>

        {unassignedCount > 0 && (
          <button
            type="button"
            onClick={onNavigateToOptimizer}
            className="px-3.5 py-2 text-xs font-semibold text-[#1B362D] bg-white border border-[#D8D0C0] hover:border-[#1B362D] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#9A6B3F]" />
            <span>Auto-Assign {unassignedCount} Unassigned</span>
          </button>
        )}
      </div>

      {/* Unified Card: Filter Bar + Streamlined 6-Column Table */}
      <div className="bg-white border border-[#E2DDD1] rounded-xl overflow-hidden">
        <div className="p-3 border-b border-[#ECE7DC] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'arrivals' as const, label: 'Arrivals', count: arrivalsCount },
              { id: 'in_house' as const, label: 'In-House', count: inHouseCount },
              { id: 'departures' as const, label: 'Due Out', count: departuresCount },
              { id: 'all' as const, label: 'All', count: reservations.length },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1B362D] text-[#F7F4EE]'
                      : 'text-[#5C554B] hover:text-[#1B362D] hover:bg-[#F6F3EC]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-[#D6E2DC]' : 'text-[#8A7D6D]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-60 shrink-0">
            <Search className="w-3.5 h-3.5 text-[#8A7D6D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search guest, code, room..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF8F4] border border-[#E2DDD1] text-[#1F1D1A] rounded-lg pl-8 pr-3 py-1.5 text-xs placeholder:text-[#8A7D6D] focus:outline-none focus:border-[#1B362D] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF8F4] text-[#6B6155] text-[11px] border-b border-[#ECE7DC]">
              <tr>
                <th className="py-2.5 px-4 font-medium">Guest</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Booking &amp; Dates</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Room</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Status</th>
                <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">Balance</th>
                <th className="py-2.5 px-4 text-right font-medium whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] text-[#3D3831]">
              {filteredReservations.map((res) => {
                const guest = guests.find((g) => g.id === res.guestId);
                const room = rooms.find((r) => r.id === res.assignedRoomId);
                if (!guest) return null;

                const isCheckedIn = res.status === 'checked_in';
                const isConfirmed = res.status === 'confirmed';
                const isCheckedOut = res.status === 'checked_out';

                const totalCharges =
                  res.folio.roomCharges +
                  res.folio.taxes +
                  res.folio.incidentals.reduce((acc, i) => acc + i.amount, 0);
                const balanceDue = totalCharges - res.folio.paymentsMade;

                return (
                  <tr key={res.id} className="hover:bg-[#FAF8F4] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#1F1D1A] text-sm leading-snug">
                          {guest.fullName}
                        </span>
                        {guest.vipTier !== 'first_visit' && (
                          <span
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#9A6B3F] whitespace-nowrap"
                            title={`${TIER_LABELS[guest.vipTier]} · ${guest.stayCount} stays`}
                          >
                            <Crown className="w-3 h-3" />
                            <span className="hidden sm:inline">{TIER_LABELS[guest.vipTier]}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#7D7366] mt-0.5 whitespace-nowrap">
                        {guest.hometown} · <span className="font-mono">{guest.phone}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-mono text-[#1F1D1A] font-medium tabular-nums">
                        {formatShortDate(res.checkInDate)} – {formatShortDate(res.checkOutDate)}{' '}
                        <span className="text-[#7D7366] font-normal">({res.nights}N)</span>
                      </div>
                      <div className="text-[11px] text-[#7D7366] mt-0.5">
                        <span className="font-mono">{res.confirmationCode}</span> ·{' '}
                        <span className="capitalize">{res.source.replace('_', ' ')}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {room ? (
                        <div>
                          <div className="font-serif font-semibold text-[#1B362D] text-sm">
                            Room {room.number}{' '}
                            <span className="text-[11px] font-sans font-normal text-[#7D7366]">
                              · Fl {room.floor}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#7D7366] truncate max-w-[150px]">
                            {room.bathStyle}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={onNavigateToOptimizer}
                          className="text-[#9A6B3F] hover:text-[#1B362D] font-medium text-xs flex items-center gap-1 transition-colors"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Unassigned</span>
                        </button>
                      )}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-semibold capitalize text-xs ${
                          isCheckedIn
                            ? 'text-emerald-700'
                            : isConfirmed
                            ? 'text-[#9A6B3F]'
                            : 'text-[#7D7366]'
                        }`}
                      >
                        {res.status.replace('_', ' ')}
                      </span>
                      {isCheckedIn && res.brassKeyTag && (
                        <span className="text-[11px] text-[#7D7366] block font-mono mt-0.5">
                          {res.brassKeyTag}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-[#1F1D1A]">
                        ${Math.max(0, balanceDue).toFixed(2)}
                      </span>
                      {balanceDue <= 0.01 && (
                        <span className="text-[10px] text-emerald-700 block font-sans font-medium">
                          Settled
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {isConfirmed && (
                          <button
                            type="button"
                            onClick={() => onOpenCheckInModal(res)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Check In</span>
                          </button>
                        )}

                        {isCheckedIn && (
                          <>
                            <button
                              type="button"
                              onClick={() => onOpenKeyModal(res)}
                              className="p-1.5 text-[#6B6155] hover:text-[#1B362D] hover:bg-[#EFEAE0] rounded-lg transition-colors"
                              title="Brass Room Key & After-Hours Entry PIN"
                            >
                              <KeyRound className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenFolioModal(res)}
                              className="p-1.5 text-[#6B6155] hover:text-[#1B362D] hover:bg-[#EFEAE0] rounded-lg transition-colors"
                              title="View Guest Folio Receipt"
                            >
                              <FileText className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenCheckOutModal(res)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-[#F7F4EE] text-[#1B362D] border border-[#D8D0C0] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <LogOut className="w-3.5 h-3.5 text-rose-600" />
                              <span>Check Out</span>
                            </button>
                          </>
                        )}

                        {isCheckedOut && (
                          <button
                            type="button"
                            onClick={() => onOpenFolioModal(res)}
                            className="px-2.5 py-1.5 text-xs font-medium text-[#5C554B] hover:text-[#1B362D] hover:underline underline-offset-4"
                          >
                            View Folio
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredReservations.length === 0 && (
            <div className="text-center py-12 text-[#7D7366] text-xs">
              No reservations match this filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
