import React from 'react';
import { Reservation, Guest, Room } from '../types/hotel';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import { Printer } from 'lucide-react';

interface FolioReceiptModalProps {
  reservation: Reservation;
  guest: Guest;
  room?: Room;
  onClose: () => void;
}

export const FolioReceiptModal: React.FC<FolioReceiptModalProps> = ({
  reservation,
  guest,
  room,
  onClose,
}) => {
  const roomCharges = reservation.folio.roomCharges;
  const taxes = reservation.folio.taxes;
  const incidentals = reservation.folio.incidentals;
  const incidentalsTotal = incidentals.reduce((sum, item) => sum + item.amount, 0);
  const total = roomCharges + taxes + incidentalsTotal;
  const payments = reservation.folio.paymentsMade;
  const balance = total - payments;

  return (
    <div className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#DDD6C8] rounded-xl max-w-2xl w-full p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[92vh]">
        <div className="flex items-center justify-between pb-3 border-b border-[#ECE7DC] no-print">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#6B6155] font-medium">Guest Folio Receipt</span>
            <span className="text-[#CFC6B4]">·</span>
            <span className="font-mono font-semibold text-[#1B362D]">
              {reservation.confirmationCode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-[#6B6155] hover:text-[#1F1D1A] text-lg leading-none ml-2"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Heritage Receipt */}
        <div className="bg-[#F7F4EE] text-[#1F1D1A] p-6 rounded-lg border border-[#DDD6C8] space-y-6 text-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xl font-serif font-bold text-[#1B362D]">
                {HOTEL_PROFILE.name}
              </div>
              <div className="text-[11px] text-[#6B5D4F] mt-0.5">
                {HOTEL_PROFILE.historicDesignation} · Est. {HOTEL_PROFILE.foundedYear}
              </div>
              <div className="text-[11px] text-[#4A453D] mt-1.5">
                {HOTEL_PROFILE.address.street}, {HOTEL_PROFILE.address.city},{' '}
                {HOTEL_PROFILE.address.state} {HOTEL_PROFILE.address.zip}
                <br />
                Direct: {HOTEL_PROFILE.contact.directPhone} · Toll-Free:{' '}
                {HOTEL_PROFILE.contact.tollFreePhone}
              </div>
            </div>

            <div className="text-right">
              <span className="font-semibold text-[#575148] block">Official Guest Folio</span>
              <span className="font-mono text-sm text-[#1B362D] font-bold block mt-1">
                {reservation.confirmationCode}
              </span>
              <span className="text-[11px] text-[#6B5D4F] font-mono block">
                Issued {new Date().toISOString().split('T')[0]}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#DDD6C8]">
            <div>
              <span className="text-[11px] text-[#6B5D4F] block font-medium">Guest</span>
              <div className="font-semibold text-[#1F1D1A] mt-0.5">{guest.fullName}</div>
              <div className="text-[11px] text-[#575148]">{guest.hometown}</div>
              <div className="text-[11px] text-[#575148]">{guest.email}</div>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-[#6B5D4F] block font-medium">Accommodation</span>
              <div className="font-semibold text-[#1F1D1A] mt-0.5">
                Room {room?.number || 'TBD'} ({room?.typeName || reservation.requestedRoomType})
              </div>
              <div className="text-[11px] text-[#575148] font-mono">
                {reservation.checkInDate} → {reservation.checkOutDate} ({reservation.nights}N)
              </div>
            </div>
          </div>

          <div className="border border-[#DDD6C8] rounded overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEAE0] text-[#575148] text-[11px] border-b border-[#DDD6C8]">
                <tr>
                  <th className="py-2 px-3 font-medium">Date</th>
                  <th className="py-2 px-3 font-medium">Description</th>
                  <th className="py-2 px-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD2] bg-white">
                <tr>
                  <td className="py-2 px-3 font-mono text-[11px] text-[#6B5D4F]">
                    {reservation.checkInDate}
                  </td>
                  <td className="py-2 px-3">
                    Room Accommodation ({reservation.nights} Nights @ ${reservation.bookedRate}/night)
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums">
                    ${roomCharges.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-mono text-[11px] text-[#6B5D4F]">
                    {reservation.checkInDate}
                  </td>
                  <td className="py-2 px-3">Montana Lodging Facility &amp; Sales Tax (8%)</td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums">
                    ${taxes.toFixed(2)}
                  </td>
                </tr>
                {incidentals.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 px-3 font-mono text-[11px] text-[#6B5D4F]">{item.date}</td>
                    <td className="py-2 px-3">{item.description}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      ${item.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-64 space-y-1.5">
              <div className="flex justify-between text-[#575148]">
                <span>Total Charges:</span>
                <span className="font-mono tabular-nums font-medium">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#1B362D]">
                <span>Payments Received:</span>
                <span className="font-mono tabular-nums">-${payments.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#1B362D] font-bold border-t border-[#DDD6C8] pt-1.5 text-sm">
                <span>Balance Due:</span>
                <span className="font-mono tabular-nums">${Math.max(0, balance).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#DDD6C8] text-[11px] text-[#6B5D4F] text-center">
            Thank you for visiting The Fort Peck Hotel in Montana’s Missouri River Country.
          </div>
        </div>
      </div>
    </div>
  );
};
