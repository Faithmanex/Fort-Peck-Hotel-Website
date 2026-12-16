import React, { useState } from 'react';
import { Guest, Reservation, Room, VIPTier } from '../types/hotel';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import { TODAY_ISO } from '../data/mockHotelData';
import { UserCheck } from 'lucide-react';

interface WalkInModalProps {
  rooms: Room[];
  onConfirmWalkIn: (guest: Guest, reservation: Reservation, room: Room) => void;
  onClose: () => void;
}

export const WalkInModal: React.FC<WalkInModalProps> = ({
  rooms,
  onConfirmWalkIn,
  onClose,
}) => {
  const availableRooms = rooms.filter((r) => r.status === 'available');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hometown, setHometown] = useState('Glasgow, MT');
  const [idNumber, setIdNumber] = useState('');
  const [vipTier, setVipTier] = useState<VIPTier>('first_visit');
  const [nights, setNights] = useState(2);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(availableRooms[0]?.id || '');
  const [cardLast4, setCardLast4] = useState('4242');
  const [cardBrand, setCardBrand] = useState<'Visa' | 'Mastercard' | 'Amex'>('Visa');

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
  const checkInDate = TODAY_ISO;

  const checkOutDateObj = new Date(`${TODAY_ISO}T12:00:00`);
  checkOutDateObj.setDate(checkOutDateObj.getDate() + nights);
  const checkOutDate = checkOutDateObj.toISOString().split('T')[0];

  const nightlyRate = selectedRoom?.baseRate || 138;
  const roomCharges = nightlyRate * nights;
  const taxes = Number((roomCharges * HOTEL_PROFILE.lodgingTaxRate).toFixed(2));
  const total = roomCharges + taxes;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !selectedRoom) return;

    const guestId = `guest-walkin-${Date.now()}`;
    const newGuest: Guest = {
      id: guestId,
      fullName: fullName.trim(),
      email: email.trim() || `${fullName.toLowerCase().replace(/\s+/g, '.')}@guest.example`,
      phone: phone.trim() || '(406) 555-0190',
      hometown: hometown.trim() || 'Montana Traveler',
      idNumber: idNumber.trim() || `MT-DL-${Math.floor(100000 + Math.random() * 899999)}`,
      vipTier,
      stayCount: 1,
      preferences: {
        floorPreference: selectedRoom.floor === 1 ? 'ground' : 'upper',
        quietRequired: false,
        viewPreference: 'any',
        bathPreference: selectedRoom.bathStyle.includes('Clawfoot')
          ? 'clawfoot_tub'
          : 'walk_in_shower',
        porchAccessWanted: false,
        hypoallergenic: false,
        connectingRoomNeeded: false,
        earlyCheckInRequested: false,
        lateCheckOutRequested: false,
      },
      paymentMethod: {
        brand: cardBrand,
        last4: cardLast4 || '4242',
        expiry: '12/28',
      },
    };

    const newRes: Reservation = {
      id: `res-walkin-${Date.now()}`,
      confirmationCode: `FPH-W${Math.floor(1000 + Math.random() * 8999)}`,
      guestId: newGuest.id,
      checkInDate,
      checkOutDate,
      nights,
      guestsCount: 2,
      requestedRoomType: selectedRoom.type,
      bookedRate: nightlyRate,
      status: 'checked_in',
      source: 'walk_in',
      assignedRoomId: selectedRoom.id,
      actualCheckInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      brassKeyTag: `BRASS-${selectedRoom.number}`,
      keysIssued: 2,
      lodgeEntryCode: String(Math.floor(1000 + Math.random() * 8999)),
      folio: {
        roomCharges,
        taxes,
        incidentals: [],
        paymentsMade: total,
      },
    };

    onConfirmWalkIn(newGuest, newRes, selectedRoom);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#DDD6C8] rounded-xl max-w-xl w-full p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[92vh]">
        <div className="flex items-start justify-between pb-3 border-b border-[#ECE7DC]">
          <div>
            <p className="text-xs font-medium text-[#9A6B3F]">{HOTEL_PROFILE.name}</p>
            <h3 className="text-xl font-serif font-semibold text-[#1B362D]">
              Walk-In Guest Registration
            </h3>
            <p className="text-xs text-[#6B6155] mt-0.5">
              Immediate check-in selecting exclusively from rooms marked “Available”.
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

        {availableRooms.length === 0 ? (
          <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs text-center space-y-2">
            <p className="font-semibold text-sm">No Available Rooms Ready</p>
            <p>
              Mark a cleaned room as “Available” in the Rooms tab before registering a walk-in
              guest.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Guest Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wyatt Morrison"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#1B362D] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Hometown</label>
                <input
                  type="text"
                  value={hometown}
                  onChange={(e) => setHometown(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#1B362D] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Driver’s License / ID</label>
                <input
                  type="text"
                  placeholder="MT-DL-..."
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5 font-mono focus:outline-none focus:border-[#1B362D] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Phone</label>
                <input
                  type="tel"
                  placeholder="(406) 555-..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5 font-mono focus:outline-none focus:border-[#1B362D] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Patron Status</label>
                <select
                  value={vipTier}
                  onChange={(e) => setVipTier(e.target.value as VIPTier)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1B362D]"
                >
                  <option value="first_visit">First Visit</option>
                  <option value="returning">Returning Guest</option>
                  <option value="heritage_club">Heritage Club</option>
                  <option value="patron">Fort Peck Patron</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#ECE7DC]">
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Nights</label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={nights}
                  onChange={(e) => setNights(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5 font-mono"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[#4A453D] font-medium mb-1">
                  Available Room ({availableRooms.length} Ready)
                </label>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5"
                >
                  {availableRooms.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      Room {rm.number} · {rm.typeName} ({rm.bathStyle}) — ${rm.baseRate}/night
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedRoom && (
              <div className="bg-[#FAF8F4] p-3 rounded-lg border border-[#E2DDD1] flex items-center justify-between text-[11px]">
                <div>
                  <span className="font-semibold text-[#1B362D]">
                    Room {selectedRoom.number} · Floor {selectedRoom.floor} ({selectedRoom.wing})
                  </span>
                  <span className="text-[#7D7366] block font-mono">
                    {checkInDate} → {checkOutDate} ({nights}N)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[#1B362D] font-mono font-bold text-sm tabular-nums">
                    ${total.toFixed(2)}
                  </span>
                  <span className="text-[#7D7366] text-[10px] block">incl. 8% MT tax</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#ECE7DC]">
              <div>
                <label className="block text-[#4A453D] font-medium mb-1">Card Brand</label>
                <select
                  value={cardBrand}
                  onChange={(e) => setCardBrand(e.target.value as any)}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-2.5 py-1.5"
                >
                  <option value="Visa">Visa</option>
                  <option value="Mastercard">Mastercard</option>
                  <option value="Amex">Amex</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[#4A453D] font-medium mb-1">Card Last 4 Digits</label>
                <input
                  type="text"
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-[#FAF8F4] border border-[#D8D0C0] text-[#1F1D1A] rounded-lg px-3 py-1.5 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#ECE7DC]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-[#6B6155] hover:text-[#1F1D1A]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold flex items-center gap-1.5"
              >
                <UserCheck className="w-4 h-4" />
                <span>Check In &amp; Issue Brass Key</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
