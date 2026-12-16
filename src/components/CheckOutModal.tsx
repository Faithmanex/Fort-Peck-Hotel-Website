import React, { useState } from 'react';
import { Guest, Reservation, Room, FolioItem } from '../types/hotel';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import { LogOut, CreditCard, Plus, Trash2 } from 'lucide-react';

interface CheckOutModalProps {
  reservation: Reservation;
  guest: Guest;
  room?: Room;
  onConfirmCheckOut: (
    reservationId: string,
    roomId: string,
    updatedFolioItems?: FolioItem[]
  ) => void;
  onClose: () => void;
}

export const CheckOutModal: React.FC<CheckOutModalProps> = ({
  reservation,
  guest,
  room,
  onConfirmCheckOut,
  onClose,
}) => {
  const [incidentals, setIncidentals] = useState<FolioItem[]>(reservation.folio.incidentals);
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState<
    'dining_room' | 'lounge' | 'marina_theatre' | 'service'
  >('lounge');
  const [showAddCharge, setShowAddCharge] = useState(false);

  const roomCharges = reservation.folio.roomCharges;
  const taxes = reservation.folio.taxes;
  const incidentalsTotal = incidentals.reduce((sum, item) => sum + item.amount, 0);
  const totalBill = roomCharges + taxes + incidentalsTotal;
  const paymentsMade = reservation.folio.paymentsMade;
  const balanceDue = totalBill - paymentsMade;

  const handleAddCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || !newAmount) return;

    const newItem: FolioItem = {
      id: `inc-${Date.now()}`,
      description: newDesc.trim(),
      amount: parseFloat(newAmount),
      category: newCategory,
      date: new Date().toISOString().split('T')[0],
    };

    setIncidentals([...incidentals, newItem]);
    setNewDesc('');
    setNewAmount('');
    setShowAddCharge(false);
  };

  const handleRemoveCharge = (id: string) => {
    setIncidentals(incidentals.filter((i) => i.id !== id));
  };

  const handleExecuteCheckout = () => {
    if (!room) return;
    onConfirmCheckOut(reservation.id, room.id, incidentals);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#DDD6C8] rounded-xl max-w-xl w-full p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[92vh]">
        <div className="flex items-start justify-between pb-3 border-b border-[#ECE7DC]">
          <div>
            <p className="text-xs font-medium text-[#9A6B3F]">{HOTEL_PROFILE.name}</p>
            <h3 className="text-xl font-serif font-semibold text-[#1B362D]">
              Check-Out &amp; Folio Settlement
            </h3>
            <p className="text-xs text-[#6B6155] mt-0.5">
              Room <strong className="text-[#1F1D1A] font-serif">{room?.number}</strong> ·{' '}
              {guest.fullName} ({reservation.confirmationCode})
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

        <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs text-amber-900 leading-relaxed">
          <strong>Housekeeping Trigger: </strong>
          Completing check-out updates Room {room?.number} to{' '}
          <strong>“Needs Cleaning”</strong> and returns brass key{' '}
          <span className="font-mono">{reservation.brassKeyTag || `BRASS-${room?.number}`}</span>{' '}
          to the reception rack.
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#1F1D1A]">Itemized Stay Folio</span>
            <button
              type="button"
              onClick={() => setShowAddCharge(!showAddCharge)}
              className="text-[#9A6B3F] hover:text-[#1B362D] font-medium hover:underline flex items-center gap-1 text-[11px]"
            >
              <Plus className="w-3 h-3" />
              <span>Add Dining / Lounge Charge</span>
            </button>
          </div>

          {showAddCharge && (
            <form
              onSubmit={handleAddCharge}
              className="bg-[#FAF8F4] p-3 rounded-lg border border-[#E2DDD1] space-y-2"
            >
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Charge description..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="col-span-2 bg-white border border-[#D8D0C0] text-[#1F1D1A] rounded px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="Amount ($)"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="bg-white border border-[#D8D0C0] text-[#1F1D1A] rounded px-2.5 py-1.5 text-xs font-mono"
                />
              </div>
              <div className="flex items-center justify-between">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="bg-white border border-[#D8D0C0] text-[#1F1D1A] rounded px-2 py-1 text-xs"
                >
                  <option value="dining_room">Fort Peck Dining Room</option>
                  <option value="lounge">Historic Timber Lounge</option>
                  <option value="marina_theatre">Lake Marina / Summer Theatre</option>
                  <option value="service">Lodge Service</option>
                </select>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddCharge(false)}
                    className="text-[#6B6155] hover:text-[#1F1D1A] text-[11px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-[#1B362D] text-[#F7F4EE] font-semibold rounded text-[11px]"
                  >
                    Add Charge
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="bg-[#FAF8F4] rounded-lg border border-[#E2DDD1] divide-y divide-[#ECE7DC]">
            <div className="p-3 flex items-center justify-between text-[#3D3831]">
              <div>
                <span className="font-medium text-[#1F1D1A] block">
                  Accommodation ({reservation.nights} Nights @ ${reservation.bookedRate}/night)
                </span>
                <span className="text-[11px] text-[#7D7366]">{room?.typeName}</span>
              </div>
              <span className="font-mono tabular-nums font-semibold">
                ${roomCharges.toFixed(2)}
              </span>
            </div>

            <div className="p-3 flex items-center justify-between text-[#6B6155] text-[11px]">
              <span>Montana Lodging Facility &amp; Sales Tax (8%)</span>
              <span className="font-mono tabular-nums font-semibold">${taxes.toFixed(2)}</span>
            </div>

            {incidentals.map((inc) => (
              <div
                key={inc.id}
                className="p-3 flex items-center justify-between text-[#3D3831] group"
              >
                <div>
                  <span className="font-medium block text-[#1F1D1A]">{inc.description}</span>
                  <span className="text-[10px] text-[#7D7366] capitalize">
                    {inc.category.replace('_', ' ')} · {inc.date}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums font-semibold">
                    ${inc.amount.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCharge(inc.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#8A7D6D] hover:text-rose-600 transition-opacity p-0.5"
                    title="Remove charge"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#FAF8F4] p-3.5 rounded-lg border border-[#E2DDD1] space-y-1.5">
            <div className="flex justify-between text-[#6B6155]">
              <span>Gross Folio Total:</span>
              <span className="font-mono tabular-nums">${totalBill.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#6B6155]">
              <span>Payments &amp; Deposits Applied:</span>
              <span className="font-mono tabular-nums text-emerald-700">
                -${paymentsMade.toFixed(2)}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E2DDD1] flex justify-between items-baseline font-bold">
              <span className="text-[#1F1D1A] text-sm">Balance Due:</span>
              <span className="font-mono tabular-nums text-base text-[#1B362D]">
                ${Math.max(0, balanceDue).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#FAF8F4] p-3 rounded-lg border border-[#E2DDD1] flex items-center justify-between text-xs text-[#3D3831]">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#8A7D6D]" />
            <span>
              Settle via {guest.paymentMethod.brand} ****{guest.paymentMethod.last4}
            </span>
          </div>
          <span className="text-emerald-700 font-medium">Ready to Settle</span>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#ECE7DC]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs text-[#6B6155] hover:text-[#1F1D1A]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExecuteCheckout}
            className="px-5 py-2 rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold text-xs flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            <span>Complete Check-Out &amp; Release Room</span>
          </button>
        </div>
      </div>
    </div>
  );
};
