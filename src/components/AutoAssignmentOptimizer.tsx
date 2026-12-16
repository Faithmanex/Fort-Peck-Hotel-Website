import React, { useState } from 'react';
import {
  Guest,
  OptimizationOptions,
  Reservation,
  Room,
  BatchOptimizationResult,
} from '../types/hotel';
import {
  runBatchAutoAssignment,
  getAvailableRoomRecommendations,
} from '../utils/assignmentEngine';
import {
  Sparkles,
  CheckCircle2,
  Crown,
  Check,
  Sliders,
  AlertCircle,
} from 'lucide-react';

interface AutoAssignmentOptimizerProps {
  reservations: Reservation[];
  guests: Guest[];
  rooms: Room[];
  onApplyAssignments: (assignments: Array<{ reservationId: string; roomId: string }>) => void;
  onSingleAssign: (reservationId: string, roomId: string) => void;
  onNavigateToRoomTracker: () => void;
}

const TIER_DISPLAY: Record<Guest['vipTier'], string> = {
  first_visit: 'First Visit',
  returning: 'Returning Guest',
  heritage_club: 'Heritage Club',
  patron: 'Fort Peck Patron',
};

export const AutoAssignmentOptimizer: React.FC<AutoAssignmentOptimizerProps> = ({
  reservations,
  guests,
  rooms,
  onApplyAssignments,
  onSingleAssign,
  onNavigateToRoomTracker,
}) => {
  const [options, setOptions] = useState<OptimizationOptions>({
    onlyAvailableRooms: true,
    allowReturningUpgrades: true,
    clusterHousekeeping: true,
    respectQuietHall: true,
  });

  const [isSolving, setIsSolving] = useState(false);
  const [batchResult, setBatchResult] = useState<BatchOptimizationResult | null>(null);

  const unassignedReservations = reservations.filter(
    (r) => r.status === 'confirmed' && !r.assignedRoomId
  );

  const assignedReservations = reservations.filter(
    (r) => r.status === 'confirmed' && r.assignedRoomId
  );

  const strictlyAvailableRooms = rooms.filter((r) => r.status === 'available');

  const handleRunOptimizer = () => {
    setIsSolving(true);
    setTimeout(() => {
      const result = runBatchAutoAssignment(
        unassignedReservations,
        guests,
        rooms,
        reservations,
        options
      );
      setBatchResult(result);
      setIsSolving(false);
    }, 350);
  };

  const handleConfirmBatch = () => {
    if (!batchResult) return;
    const assignmentsToApply = batchResult.assignments.map((a) => {
      const room = rooms.find((r) => r.number === a.roomNumber)!;
      return {
        reservationId: a.reservationId,
        roomId: room.id,
      };
    });

    onApplyAssignments(assignmentsToApply);
    setBatchResult(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-semibold text-[#1B362D] tracking-tight">
            Automated Room Assignment
          </h2>
          <p className="text-xs text-[#6B6155] mt-0.5">
            Pairs incoming guests with strictly{' '}
            <strong className="text-emerald-700 font-semibold">
              Available ({strictlyAvailableRooms.length})
            </strong>{' '}
            rooms by bath style, floor, view, and patron tier.{' '}
            <button
              type="button"
              onClick={onNavigateToRoomTracker}
              className="text-[#9A6B3F] hover:text-[#1B362D] font-medium hover:underline underline-offset-4"
            >
              Manage Rooms →
            </button>
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunOptimizer}
          disabled={isSolving || unassignedReservations.length === 0}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto ${
            unassignedReservations.length === 0
              ? 'bg-[#EFEAE0] text-[#9A9083] cursor-not-allowed'
              : 'bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE]'
          }`}
        >
          <Sparkles className={`w-3.5 h-3.5 ${isSolving ? 'animate-spin' : ''}`} />
          <span>
            {isSolving
              ? 'Matching Rooms...'
              : `Auto-Assign ${unassignedReservations.length} Pending`}
          </span>
        </button>
      </div>

      {/* Solver Rules */}
      <div className="bg-white border border-[#E2DDD1] p-3.5 rounded-xl text-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[#1B362D] font-semibold">
          <Sliders className="w-3.5 h-3.5 text-[#9A6B3F]" />
          <span>Matching Rules</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#4A453D]">
          <label className="flex items-center gap-2 cursor-not-allowed">
            <input
              type="checkbox"
              checked={options.onlyAvailableRooms}
              disabled
              className="accent-emerald-700 w-3.5 h-3.5"
            />
            <span>Available Rooms Only</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.allowReturningUpgrades}
              onChange={(e) =>
                setOptions({ ...options, allowReturningUpgrades: e.target.checked })
              }
              className="accent-[#1B362D] w-3.5 h-3.5"
            />
            <span>Returning Patron Upgrades</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.respectQuietHall}
              onChange={(e) => setOptions({ ...options, respectQuietHall: e.target.checked })}
              className="accent-[#1B362D] w-3.5 h-3.5"
            />
            <span>Quiet Wing Priority</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.clusterHousekeeping}
              onChange={(e) => setOptions({ ...options, clusterHousekeeping: e.target.checked })}
              className="accent-[#1B362D] w-3.5 h-3.5"
            />
            <span>Cluster Floor Turnovers</span>
          </label>
        </div>
      </div>

      {/* Batch Proposal Preview */}
      {batchResult && (
        <div className="bg-white border-2 border-[#1B362D] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#ECE7DC]">
            <div>
              <h3 className="text-base font-serif font-semibold text-[#1B362D]">
                Batch Proposal · {batchResult.successCount} Matches ({batchResult.averageScore}% Avg)
              </h3>
              <p className="text-xs text-[#6B6155] mt-0.5">
                {batchResult.upgradesGranted} complimentary returning-guest upgrades included.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBatchResult(null)}
                className="px-3 py-1.5 text-xs text-[#6B6155] hover:text-[#1F1D1A]"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleConfirmBatch}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply All {batchResult.assignments.length}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {batchResult.assignments.map((assignment) => (
              <div
                key={assignment.reservationId}
                className="bg-[#FAF8F4] p-3.5 rounded-lg border border-[#E2DDD1] space-y-1 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#1F1D1A] text-sm block">
                      {assignment.guestName}
                    </span>
                    <span className="text-[11px] text-[#6B6155]">
                      Room{' '}
                      <strong className="text-[#1B362D] font-mono text-sm">
                        {assignment.roomNumber}
                      </strong>
                    </span>
                  </div>
                  <span className="font-mono text-emerald-700 font-bold text-sm tabular-nums">
                    {assignment.matchScore}%
                  </span>
                </div>
                <div className="text-[11px] text-[#9A6B3F] font-medium">
                  {assignment.roomType}
                  {assignment.isUpgrade && ' · Patron Upgrade'}
                </div>
                <p className="text-[11px] text-[#6B6155] leading-snug">{assignment.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Unassigned Arrivals */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#1B362D]">
            Pending Arrivals ({unassignedReservations.length})
          </h3>
          <span className="text-xs text-[#7D7366] font-mono tabular-nums">
            {strictlyAvailableRooms.length} available rooms
          </span>
        </div>

        {unassignedReservations.length === 0 ? (
          <div className="text-center py-10 border border-[#E2DDD1] rounded-xl bg-white text-[#6B6155] text-xs">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 mx-auto mb-2" />
            <p className="text-[#1F1D1A] font-medium">All confirmed arrivals have assigned rooms.</p>
            <p className="text-[#7D7366] mt-1">
              New bookings from the guest website will queue here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {unassignedReservations.map((res) => {
              const guest = guests.find((g) => g.id === res.guestId);
              if (!guest) return null;

              const availableRecommendations = getAvailableRoomRecommendations(
                guest,
                res,
                rooms,
                reservations,
                options
              );
              const topPick = availableRecommendations[0];
              const topRoom = topPick ? rooms.find((r) => r.id === topPick.roomId) : null;

              return (
                <div
                  key={res.id}
                  className="bg-white border border-[#E2DDD1] rounded-xl p-4 hover:border-[#CFC6B4] transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#1F1D1A] text-sm">
                          {guest.fullName}
                        </span>
                        <span className="text-[#CFC6B4]" aria-hidden="true">·</span>
                        <span className="font-mono text-[#6B6155] tabular-nums">
                          {res.confirmationCode}
                        </span>
                        <span className="text-[#CFC6B4]" aria-hidden="true">·</span>
                        <span className="text-[#9A6B3F] font-medium flex items-center gap-1">
                          {guest.vipTier !== 'first_visit' && <Crown className="w-3 h-3" />}
                          {TIER_DISPLAY[guest.vipTier]}
                        </span>
                        <span className="text-[#CFC6B4]" aria-hidden="true">·</span>
                        <span className="text-[#6B6155] font-mono tabular-nums">
                          {res.nights}N ({res.checkInDate} → {res.checkOutDate})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#6B6155]">
                        <span>
                          Floor:{' '}
                          <strong className="text-[#1F1D1A] capitalize">
                            {guest.preferences.floorPreference}
                          </strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Bath:{' '}
                          <strong className="text-[#1F1D1A] capitalize">
                            {guest.preferences.bathPreference.replace('_', ' ')}
                          </strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          View:{' '}
                          <strong className="text-[#1F1D1A] capitalize">
                            {guest.preferences.viewPreference.replace('_', ' ')}
                          </strong>
                        </span>
                        {guest.preferences.porchAccessWanted && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#9A6B3F] font-medium">Porch Access</span>
                          </>
                        )}
                      </div>

                      {guest.specialRequests && (
                        <div className="text-[11px] text-[#4A453D] bg-[#FAF8F4] px-3 py-2 rounded-lg border border-[#ECE7DC]">
                          <span className="text-[#7D7366] font-medium">Note: </span>
                          {guest.specialRequests}
                        </div>
                      )}
                    </div>

                    {/* Recommendation Controls */}
                    <div className="lg:w-96 bg-[#FAF8F4] p-3.5 rounded-lg border border-[#E2DDD1] space-y-2 text-xs shrink-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[#9A6B3F] text-[11px] font-semibold flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Top Match
                        </span>
                        {topPick && (
                          <span className="font-mono text-emerald-700 font-bold tabular-nums">
                            {topPick.matchScore}% Match
                          </span>
                        )}
                      </div>

                      {topRoom && topPick ? (
                        <>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-base font-serif font-bold text-[#1B362D]">
                              Room {topRoom.number}
                            </span>
                            <span className="text-[11px] text-[#6B6155]">
                              Floor {topRoom.floor} · {topRoom.typeName}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#6B6155] leading-snug">
                            {topPick.overallReason}
                          </p>

                          <div className="pt-2 flex items-center gap-2 border-t border-[#E2DDD1]">
                            <select
                              value={topRoom.id}
                              onChange={(e) => onSingleAssign(res.id, e.target.value)}
                              className="bg-white border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-2 py-1.5 text-[11px] focus:outline-none focus:border-[#1B362D] flex-1 min-w-0"
                            >
                              <option value={topRoom.id}>
                                Room {topRoom.number} ({topPick.matchScore}%)
                              </option>
                              {availableRecommendations.slice(1).map((alt) => {
                                const altRoom = rooms.find((r) => r.id === alt.roomId);
                                if (!altRoom) return null;
                                return (
                                  <option key={alt.roomId} value={alt.roomId}>
                                    Room {altRoom.number} · {altRoom.typeName} ({alt.matchScore}%)
                                  </option>
                                );
                              })}
                            </select>

                            <button
                              type="button"
                              onClick={() => onSingleAssign(res.id, topRoom.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold text-[11px] transition-colors whitespace-nowrap"
                            >
                              Assign {topRoom.number}
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="py-2 text-[#6B6155] text-xs">
                          <AlertCircle className="w-4 h-4 text-amber-600 inline mr-1" />
                          No Available rooms ready. Release cleaned rooms in Rooms tab.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Already Assigned Arrivals */}
      {assignedReservations.length > 0 && (
        <div className="pt-4 space-y-3">
          <h3 className="text-sm font-semibold text-[#1B362D]">
            Pre-Assigned Arrivals ({assignedReservations.length})
          </h3>
          <div className="border border-[#E2DDD1] rounded-xl overflow-x-auto bg-white">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF8F4] text-[#6B6155] text-[11px] border-b border-[#ECE7DC]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Guest</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">Code</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">Room</th>
                  <th className="py-2.5 px-3 font-medium">Category</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">Nights</th>
                  <th className="py-2.5 px-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0] text-[#3D3831]">
                {assignedReservations.map((res) => {
                  const guest = guests.find((g) => g.id === res.guestId);
                  const room = rooms.find((r) => r.id === res.assignedRoomId);
                  if (!guest || !room) return null;
                  return (
                    <tr key={res.id} className="hover:bg-[#FAF8F4]">
                      <td className="py-2.5 px-4 font-medium text-[#1F1D1A]">{guest.fullName}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-[#6B6155] whitespace-nowrap">
                        {res.confirmationCode}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#1B362D] whitespace-nowrap">
                        Room {room.number}{' '}
                        <span className="text-[10px] text-[#7D7366] font-normal">
                          (Fl {room.floor})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#6B6155]">
                        {room.typeName} · {room.bathStyle}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap">
                        {res.nights}N
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSingleAssign(res.id, '')}
                          className="text-[#6B6155] hover:text-rose-700 text-xs font-medium"
                        >
                          Unassign
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
