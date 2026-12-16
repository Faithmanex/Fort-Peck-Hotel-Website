import React, { useState } from 'react';
import { Guest, Reservation, Room } from '../types/hotel';
import { getAvailableRoomRecommendations } from '../utils/assignmentEngine';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import { ROOM_IMAGES } from '../data/roomImages';
import { UserCheck, KeyRound, Crown, Check } from 'lucide-react';

interface CheckInModalProps {
  reservation: Reservation;
  guest: Guest;
  rooms: Room[];
  allReservations: Reservation[];
  onConfirmCheckIn: (
    reservationId: string,
    assignedRoomId: string,
    keysCount: number,
    entryPin: string
  ) => void;
  onClose: () => void;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({
  reservation,
  guest,
  rooms,
  allReservations,
  onConfirmCheckIn,
  onClose,
}) => {
  const availableRooms = rooms.filter((r) => r.status === 'available');

  const recommendations = getAvailableRoomRecommendations(
    guest,
    reservation,
    rooms,
    allReservations
  );

  const preAssignedAvailable =
    reservation.assignedRoomId &&
    availableRooms.some((r) => r.id === reservation.assignedRoomId);

  const initialRoomId = preAssignedAvailable
    ? reservation.assignedRoomId!
    : recommendations[0]?.roomId || availableRooms[0]?.id || '';

  const [selectedRoomId, setSelectedRoomId] = useState<string>(initialRoomId);
  const [keysCount, setKeysCount] = useState<number>(2);
  const [entryPin] = useState<string>(() =>
    String(Math.floor(1000 + Math.random() * 8999))
  );
  const [idVerified, setIdVerified] = useState<boolean>(true);
  const [porchBriefed, setPorchBriefed] = useState<boolean>(true);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
  const selectedRec = recommendations.find((rec) => rec.roomId === selectedRoomId);

  const handleCompleteCheckIn = () => {
    if (!selectedRoomId) return;
    onConfirmCheckIn(reservation.id, selectedRoomId, keysCount, entryPin);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#DDD6C8] rounded-xl max-w-2xl w-full p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[92vh]">
        <div className="flex items-start justify-between pb-3 border-b border-[#ECE7DC]">
          <div>
            <p className="text-xs font-medium text-[#9A6B3F]">{HOTEL_PROFILE.name}</p>
            <h3 className="text-xl font-serif font-semibold text-[#1B362D]">
              Express Guest Check-In
            </h3>
            <p className="text-xs text-[#6B6155] mt-0.5">
              Confirmation{' '}
              <strong className="text-[#1F1D1A] font-mono">{reservation.confirmationCode}</strong> ·{' '}
              {reservation.nights} Nights ({reservation.checkInDate} → {reservation.checkOutDate})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6B6155] hover:text-[#1F1D1A] text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Guest Card */}
        <div className="bg-[#FAF8F4] p-3.5 rounded-lg border border-[#E2DDD1] space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[#1F1D1A] font-semibold text-sm">{guest.fullName}</span>
              <span className="text-[#9A6B3F] font-medium capitalize flex items-center gap-1">
                {guest.vipTier !== 'first_visit' && <Crown className="w-3 h-3" />}
                {guest.vipTier.replace('_', ' ')}
              </span>
            </div>
            <span className="text-[#7D7366] font-mono text-[11px]">{guest.idNumber}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[#6B6155] text-[11px]">
            <div>
              Hometown: <span className="text-[#1F1D1A] font-medium">{guest.hometown}</span>
            </div>
            <div>
              Phone: <span className="text-[#1F1D1A] font-mono">{guest.phone}</span>
            </div>
            <div>
              Card:{' '}
              <span className="text-[#1F1D1A] font-mono">
                {guest.paymentMethod.brand} ****{guest.paymentMethod.last4}
              </span>
            </div>
          </div>

          {guest.specialRequests && (
            <div className="bg-white p-2.5 rounded text-[11px] text-[#4A453D] border border-[#E2DDD1]">
              <span className="text-[#9A6B3F] font-semibold">Guest Note: </span>
              {guest.specialRequests}
            </div>
          )}
        </div>

        {/* Available-Only Room Selector */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <label className="text-[#1F1D1A] font-semibold text-[11px]">
              Room Assignment{' '}
              <span className="text-emerald-700 font-normal">(Available Rooms Only)</span>
            </label>
            {selectedRec && (
              <span className="font-mono text-emerald-700 font-bold tabular-nums">
                {selectedRec.matchScore}% Match
              </span>
            )}
          </div>

          {availableRooms.length === 0 ? (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
              No rooms are currently marked “Available”. Turn over cleaned rooms in the Rooms tab
              first.
            </div>
          ) : (
            <div className="space-y-2">
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#1B362D] focus:bg-white"
              >
                {recommendations.map((rec) => {
                  const rm = rooms.find((r) => r.id === rec.roomId);
                  if (!rm) return null;
                  return (
                    <option key={rm.id} value={rm.id}>
                      Room {rm.number} · {rm.typeName} ({rm.bathStyle}) · Floor {rm.floor} —{' '}
                      {rec.matchScore}% Match {rec.isUpgrade ? '[Patron Upgrade]' : ''}
                    </option>
                  );
                })}
              </select>

              {selectedRoom && (
                <div className="bg-[#FAF8F4] p-2.5 rounded-lg border border-[#E2DDD1] flex items-center justify-between gap-3 text-[11px] text-[#6B6155]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-24 aspect-[4/3] rounded overflow-hidden bg-[#EFEAE0] border border-[#E2DDD1] shrink-0">
                      <img
                        src={ROOM_IMAGES[selectedRoom.type].src}
                        alt={`Room ${selectedRoom.number} — ${ROOM_IMAGES[selectedRoom.type].alt}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate">
                        <strong className="text-[#1B362D]">Room {selectedRoom.number}</strong> ·{' '}
                        {selectedRoom.wing}
                      </div>
                      <div className="mt-0.5 truncate">
                        {selectedRoom.bedType} · {selectedRoom.bathStyle}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#8A7D6D]">
                        {selectedRoom.typeName} · {ROOM_IMAGES[selectedRoom.type].sqFt}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-emerald-700 font-semibold flex items-center gap-1 justify-end">
                      <Check className="w-3 h-3" /> Ready
                    </span>
                    <span className="text-[#8A7D6D] text-[10px]">
                      Cleaned {selectedRoom.lastCleanedTime || 'Today'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desk Checklist & Brass Key Tag */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-[#FAF8F4] p-3.5 rounded-lg border border-[#E2DDD1] space-y-2.5">
            <span className="text-[#6B6155] font-semibold text-[11px] block">
              Front Desk Checklist
            </span>
            <label className="flex items-center gap-2 text-[#1F1D1A] cursor-pointer">
              <input
                type="checkbox"
                checked={idVerified}
                onChange={(e) => setIdVerified(e.target.checked)}
                className="accent-[#1B362D]"
              />
              <span>Photo ID &amp; Registration Card Signed</span>
            </label>
            <label className="flex items-center gap-2 text-[#1F1D1A] cursor-pointer">
              <input
                type="checkbox"
                checked={porchBriefed}
                onChange={(e) => setPorchBriefed(e.target.checked)}
                className="accent-[#1B362D]"
              />
              <span>Lobby Wi-Fi &amp; Porch Quiet Hours</span>
            </label>
          </div>

          <div className="bg-[#FAF8F4] p-3.5 rounded-lg border border-[#E2DDD1] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[#6B6155] font-semibold text-[11px] flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-[#9A6B3F]" />
                <span>Brass Key &amp; Porch PIN</span>
              </span>
              <span className="font-mono text-[#1B362D] font-bold">
                BRASS-{selectedRoom?.number || '---'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[#6B6155]">Physical Brass Keys:</span>
              <select
                value={keysCount}
                onChange={(e) => setKeysCount(Number(e.target.value))}
                className="bg-white border border-[#D8D0C0] text-[#1F1D1A] rounded px-2 py-1 text-xs"
              >
                <option value={1}>1 Brass Key</option>
                <option value={2}>2 Brass Keys</option>
              </select>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#6B6155]">
              <span>After-Hours Door PIN:</span>
              <span className="font-mono text-[#1B362D] font-semibold tracking-widest">
                {entryPin}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#ECE7DC]">
          <span className="text-[11px] text-[#7D7366]">
            Check-out {reservation.checkOutDate} at {HOTEL_PROFILE.contact.checkOutTime}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-[#6B6155] hover:text-[#1F1D1A]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCompleteCheckIn}
              disabled={!selectedRoomId || !idVerified}
              className="px-5 py-2 rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold text-xs flex items-center gap-1.5 disabled:bg-[#E2DDD1] disabled:text-[#8A7D6D]"
            >
              <UserCheck className="w-4 h-4" />
              <span>Complete Check-In</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
