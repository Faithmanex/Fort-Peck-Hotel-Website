import React from 'react';
import { MockEmailRecord } from '../types/hotel';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import { ROOM_IMAGES } from '../data/roomImages';
import { Mail, X, CheckCircle2, CreditCard, MapPin, Phone } from 'lucide-react';

interface MockEmailModalProps {
  email: MockEmailRecord;
  onClose: () => void;
}

export const MockEmailModal: React.FC<MockEmailModalProps> = ({ email, onClose }) => {
  const roomImg = ROOM_IMAGES[email.roomType];
  const balanceDue = Math.max(0, email.totalAmount - email.amountPaid);

  const headingByKind: Record<MockEmailRecord['kind'], string> = {
    booking_confirmed: 'Your Stay at Fort Peck Hotel Is Confirmed',
    booking_modified: 'Your Reservation Has Been Updated',
    payment_receipt: 'Payment Receipt — Fort Peck Hotel',
    booking_cancelled: 'Your Reservation Has Been Cancelled',
  };

  return (
    <div
      className="fixed inset-0 bg-[#141917]/75 backdrop-blur-xs z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Mock Confirmation Email Preview"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#DDD6C8] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl text-[#1F1D1A]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mock Mail Client Chrome */}
        <div className="px-5 py-3.5 bg-[#FAF8F4] border-b border-[#E2DDD1] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#5C554B]">
            <Mail className="w-4 h-4 text-[#9A6B3F]" />
            <span className="font-semibold text-[#1B362D]">Mock Email Preview</span>
            <span className="text-[#8A7D6D]">· Simulated inbox message (no live email sent)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close email preview"
            className="p-1 text-[#6B6155] hover:text-[#1F1D1A] rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Email Headers */}
        <div className="px-6 py-4 border-b border-[#ECE7DC] bg-white space-y-1.5 text-xs">
          <div className="flex gap-2">
            <span className="w-16 text-[#7D7366] shrink-0">From:</span>
            <span className="font-mono text-[#1F1D1A]">{email.from}</span>
          </div>
          <div className="flex gap-2">
            <span className="w-16 text-[#7D7366] shrink-0">To:</span>
            <span className="font-mono text-[#1F1D1A]">{email.to}</span>
          </div>
          <div className="flex gap-2">
            <span className="w-16 text-[#7D7366] shrink-0">Subject:</span>
            <span className="font-semibold text-[#1B362D]">{email.subject}</span>
          </div>
          <div className="flex gap-2">
            <span className="w-16 text-[#7D7366] shrink-0">Sent:</span>
            <span className="font-mono text-[#6B6155]">{email.sentAt}</span>
          </div>
        </div>

        {/* Rendered Email Body */}
        <div className="p-6 bg-[#F7F4EE]">
          <div className="bg-white border border-[#DDD6C8] rounded-xl overflow-hidden">
            {/* Brand Masthead */}
            <div className="bg-[#1B362D] text-[#F7F4EE] px-6 py-5 flex items-baseline justify-between gap-4">
              <div>
                <div className="font-serif text-xl font-semibold tracking-tight">
                  {HOTEL_PROFILE.name}
                </div>
                <div className="text-[11px] text-[#C9D6CF] mt-0.5">
                  Est. 1934 · Fort Peck, Montana
                </div>
              </div>
              <div className="text-right font-mono text-xs">
                <span className="text-[#C9D6CF] block text-[10px]">Confirmation</span>
                <span className="text-[#E6C287] font-semibold">{email.confirmationCode}</span>
              </div>
            </div>

            {/* Room Banner */}
            {email.kind !== 'booking_cancelled' && (
              <div className="relative h-40 w-full bg-[#EFEAE0] overflow-hidden border-b border-[#ECE7DC]">
                <img
                  src={roomImg.src}
                  alt={roomImg.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-6 right-6 text-[#F7F4EE]">
                  <div className="font-serif text-lg font-semibold leading-tight">
                    {email.roomName}
                  </div>
                  <div className="text-[11px] text-[#E8DFCE]">{roomImg.sqFt}</div>
                </div>
              </div>
            )}

            <div className="p-6 space-y-5 text-xs text-[#3D3831]">
              <div className="space-y-1.5">
                <h4 className="font-serif text-lg font-semibold text-[#1B362D]">
                  {headingByKind[email.kind]}
                </h4>
                <p className="leading-relaxed text-[#4A453D]">
                  Dear {email.guestName},{' '}
                  {email.kind === 'booking_cancelled'
                    ? `we have cancelled reservation ${email.confirmationCode} as requested. Any mock online payment collected has been marked for full refund under our 48-hour policy.`
                    : email.kind === 'booking_modified'
                    ? `your updated stay details for reservation ${email.confirmationCode} are confirmed below and synced with our Fort Peck front desk.`
                    : email.kind === 'payment_receipt'
                    ? `thank you for settling your balance online. Your payment receipt and updated folio details are summarized below.`
                    : `thank you for reserving directly with The Fort Peck Hotel. We look forward to welcoming you to Montana's Missouri River Country.`}
                </p>
              </div>

              {/* Stay Details Grid */}
              <div className="grid grid-cols-2 gap-3 bg-[#FAF8F4] border border-[#E2DDD1] rounded-lg p-4">
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Check-In</span>
                  <span className="font-mono font-semibold text-[#1F1D1A]">
                    {email.checkInDate} · {HOTEL_PROFILE.contact.checkInTime}
                  </span>
                </div>
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Check-Out</span>
                  <span className="font-mono font-semibold text-[#1F1D1A]">
                    {email.checkOutDate} · {HOTEL_PROFILE.contact.checkOutTime}
                  </span>
                </div>
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Accommodation</span>
                  <span className="font-medium text-[#1F1D1A]">{email.roomName}</span>
                </div>
                <div>
                  <span className="text-[#7D7366] block text-[11px]">Party &amp; Length</span>
                  <span className="font-medium text-[#1F1D1A]">
                    {email.guestsCount} {email.guestsCount === 1 ? 'Guest' : 'Guests'} ·{' '}
                    {email.nights} {email.nights === 1 ? 'Night' : 'Nights'}
                  </span>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="border border-[#E2DDD1] rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#1B362D] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#9A6B3F]" />
                    <span>Payment Summary (Demo)</span>
                  </span>
                  {email.paymentReceiptId && (
                    <span className="font-mono text-[11px] text-[#7D7366]">
                      Receipt {email.paymentReceiptId}
                    </span>
                  )}
                </div>

                <div className="flex justify-between text-[#5C554B]">
                  <span>Total Stay (incl. 8% MT lodging tax)</span>
                  <span className="font-mono tabular-nums font-medium">
                    ${email.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>
                    {email.kind === 'booking_cancelled' ? 'Refunded / Voided' : 'Paid Online'}
                    {email.cardSummary ? ` (${email.cardSummary})` : ''}
                  </span>
                  <span className="font-mono tabular-nums font-semibold">
                    ${email.amountPaid.toFixed(2)}
                  </span>
                </div>
                {email.kind !== 'booking_cancelled' && (
                  <div className="flex justify-between font-semibold text-[#1B362D] pt-2 border-t border-[#ECE7DC]">
                    <span>Balance Due at Check-In</span>
                    <span className="font-mono tabular-nums">${balanceDue.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {email.note && (
                <div className="text-[11px] text-[#5C554B] bg-[#FAF8F4] border border-[#ECE7DC] rounded-lg p-3">
                  <strong className="text-[#1B362D]">Note: </strong>
                  {email.note}
                </div>
              )}

              {/* Footer Contact */}
              <div className="pt-4 border-t border-[#ECE7DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#6B6155]">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#9A6B3F]" />
                  {HOTEL_PROFILE.address.street}, {HOTEL_PROFILE.address.city},{' '}
                  {HOTEL_PROFILE.address.state} {HOTEL_PROFILE.address.zip}
                </span>
                <span className="flex items-center gap-1.5 font-mono">
                  <Phone className="w-3.5 h-3.5 text-[#9A6B3F]" />
                  {HOTEL_PROFILE.contact.directPhone}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-white border-t border-[#ECE7DC] flex items-center justify-between text-xs">
          <span className="text-emerald-700 flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Logged to simulated guest outbox</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
