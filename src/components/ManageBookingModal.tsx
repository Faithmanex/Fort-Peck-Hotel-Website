import React, { useState, useEffect } from 'react';
import { Guest, MockEmailRecord, Reservation, Room, RoomType } from '../types/hotel';
import { HOTEL_PROFILE, ROOM_CATEGORIES } from '../data/hotelProfile';
import { ROOM_IMAGES } from '../data/roomImages';
import {
  Search,
  X,
  Calendar,
  CreditCard,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Loader2,
  Lock,
} from 'lucide-react';

interface ManageBookingModalProps {
  initialCode?: string;
  reservations: Reservation[];
  guests: Guest[];
  rooms: Room[];
  sentEmails: MockEmailRecord[];
  onModifyBooking: (
    reservationId: string,
    updates: {
      checkInDate: string;
      checkOutDate: string;
      nights: number;
      guestsCount: number;
      requestedRoomType: RoomType;
      bookedRate: number;
      roomCharges: number;
      taxes: number;
      specialRequests?: string;
    },
    mockEmail: MockEmailRecord
  ) => void;
  onPayBalanceOnline: (
    reservationId: string,
    amount: number,
    cardSummary: { brand: 'Visa' | 'Mastercard' | 'Amex'; last4: string; expiry: string },
    receiptId: string,
    mockEmail: MockEmailRecord
  ) => void;
  onCancelBooking: (reservationId: string, mockEmail: MockEmailRecord) => void;
  onOpenEmailPreview: (email: MockEmailRecord) => void;
  onClose: () => void;
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function detectCardBrand(cardNumber: string): 'Visa' | 'Mastercard' | 'Amex' {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('34') || digits.startsWith('37')) return 'Amex';
  if (digits.startsWith('5')) return 'Mastercard';
  return 'Visa';
}

export const ManageBookingModal: React.FC<ManageBookingModalProps> = ({
  initialCode = '',
  reservations,
  guests,
  rooms,
  sentEmails,
  onModifyBooking,
  onPayBalanceOnline,
  onCancelBooking,
  onOpenEmailPreview,
  onClose,
}) => {
  const [lookupCode, setLookupCode] = useState(initialCode);
  const [lookupEmailOrLast, setLookupEmailOrLast] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [activeResId, setActiveResId] = useState<string | null>(() => {
    if (!initialCode.trim()) return null;
    const found = reservations.find(
      (r) => r.confirmationCode.toLowerCase() === initialCode.trim().toLowerCase()
    );
    return found ? found.id : null;
  });

  // Sub-flows
  const [isEditing, setIsEditing] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [isProcessingPay, setIsProcessingPay] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Edit form fields
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editGuests, setEditGuests] = useState(2);
  const [editRoomType, setEditRoomType] = useState<RoomType>('clawfoot_heritage');
  const [editRequests, setEditRequests] = useState('');

  // Mock Payment fields
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('10/28');
  const [cardCvc, setCardCvc] = useState('424');

  const activeReservation = reservations.find((r) => r.id === activeResId) || null;
  const activeGuest = activeReservation
    ? guests.find((g) => g.id === activeReservation.guestId) || null
    : null;
  const assignedRoom = activeReservation?.assignedRoomId
    ? rooms.find((rm) => rm.id === activeReservation.assignedRoomId) || null
    : null;

  useEffect(() => {
    if (activeReservation && activeGuest) {
      setEditCheckIn(activeReservation.checkInDate);
      setEditCheckOut(activeReservation.checkOutDate);
      setEditGuests(activeReservation.guestsCount);
      setEditRoomType(activeReservation.requestedRoomType);
      setEditRequests(activeGuest.specialRequests || '');
    }
  }, [activeReservation?.id]);

  const sampleReservations = reservations
    .filter((r) => r.status === 'confirmed' || r.status === 'checked_in')
    .slice(0, 3);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    const code = lookupCode.trim().toLowerCase();
    if (!code) {
      setLookupError('Enter your Fort Peck confirmation code (for example, FPH-3401).');
      return;
    }

    const match = reservations.find((r) => r.confirmationCode.toLowerCase() === code);
    if (!match) {
      setLookupError(`No reservation found for code "${lookupCode.trim().toUpperCase()}".`);
      return;
    }

    if (lookupEmailOrLast.trim()) {
      const g = guests.find((guest) => guest.id === match.guestId);
      const q = lookupEmailOrLast.trim().toLowerCase();
      const matchesGuest =
        g?.email.toLowerCase().includes(q) || g?.fullName.toLowerCase().includes(q);
      if (!matchesGuest) {
        setLookupError('That name or email does not match the confirmation code.');
        return;
      }
    }

    setActiveResId(match.id);
    setActionNotice(null);
    setIsEditing(false);
    setIsPaying(false);
    setConfirmingCancel(false);
  };

  const buildMockEmailForCurrent = (
    kind: MockEmailRecord['kind'],
    overrides?: Partial<MockEmailRecord>
  ): MockEmailRecord => {
    const res = activeReservation!;
    const guest = activeGuest!;
    const cat =
      ROOM_CATEGORIES.find((c) => c.type === (overrides?.roomType || res.requestedRoomType)) ||
      ROOM_CATEGORIES[0];
    const incidentalsTotal = res.folio.incidentals.reduce((sum, i) => sum + i.amount, 0);
    const total = Number((res.folio.roomCharges + res.folio.taxes + incidentalsTotal).toFixed(2));

    const subjectByKind: Record<MockEmailRecord['kind'], string> = {
      booking_confirmed: `Reservation Confirmed (${res.confirmationCode}) — The Fort Peck Hotel`,
      booking_modified: `Reservation Updated (${res.confirmationCode}) — The Fort Peck Hotel`,
      payment_receipt: `Payment Receipt (${res.confirmationCode}) — The Fort Peck Hotel`,
      booking_cancelled: `Cancellation Confirmed (${res.confirmationCode}) — The Fort Peck Hotel`,
    };

    return {
      id: `mail-${Date.now()}`,
      to: guest.email,
      from: 'reservations@fortpeckhotel.example',
      subject: subjectByKind[kind],
      sentAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      kind,
      confirmationCode: res.confirmationCode,
      guestName: guest.fullName,
      roomType: res.requestedRoomType,
      roomName: cat.name,
      checkInDate: res.checkInDate,
      checkOutDate: res.checkOutDate,
      nights: res.nights,
      guestsCount: res.guestsCount,
      totalAmount: total,
      amountPaid: res.folio.paymentsMade,
      paymentReceiptId: res.paymentReceiptId,
      cardSummary: `${guest.paymentMethod.brand} •••• ${guest.paymentMethod.last4}`,
      ...overrides,
    };
  };

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReservation || !activeGuest) return;

    const start = new Date(editCheckIn).getTime();
    const end = new Date(editCheckOut).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
      setActionNotice('Departure date must be after arrival date.');
      return;
    }

    const nights = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    const cat = ROOM_CATEGORIES.find((c) => c.type === editRoomType) || ROOM_CATEGORIES[0];
    const roomCharges = cat.rateFrom * nights;
    const taxes = Number((roomCharges * HOTEL_PROFILE.lodgingTaxRate).toFixed(2));
    const incidentalsTotal = activeReservation.folio.incidentals.reduce(
      (sum, i) => sum + i.amount,
      0
    );
    const newTotal = Number((roomCharges + taxes + incidentalsTotal).toFixed(2));

    const mail = buildMockEmailForCurrent('booking_modified', {
      roomType: editRoomType,
      roomName: cat.name,
      checkInDate: editCheckIn,
      checkOutDate: editCheckOut,
      nights,
      guestsCount: editGuests,
      totalAmount: newTotal,
      note: editRequests.trim() || 'Stay changes synced directly with Fort Peck Front Desk.',
    });

    onModifyBooking(
      activeReservation.id,
      {
        checkInDate: editCheckIn,
        checkOutDate: editCheckOut,
        nights,
        guestsCount: editGuests,
        requestedRoomType: editRoomType,
        bookedRate: cat.rateFrom,
        roomCharges,
        taxes,
        specialRequests: editRequests.trim() || undefined,
      },
      mail
    );

    setIsEditing(false);
    setActionNotice('Reservation updated and mock confirmation email queued.');
  };

  const handleSettleMockPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReservation || !activeGuest) return;
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 15) return;

    const incidentalsTotal = activeReservation.folio.incidentals.reduce(
      (sum, i) => sum + i.amount,
      0
    );
    const total = Number(
      (activeReservation.folio.roomCharges + activeReservation.folio.taxes + incidentalsTotal).toFixed(2)
    );
    const balanceDue = Math.max(0, Number((total - activeReservation.folio.paymentsMade).toFixed(2)));
    if (balanceDue <= 0) return;

    setIsProcessingPay(true);
    setTimeout(() => {
      const brand = detectCardBrand(digits);
      const last4 = digits.slice(-4);
      const receiptId = `TXN-FPH-${Math.floor(10000 + Math.random() * 89999)}`;

      const mail = buildMockEmailForCurrent('payment_receipt', {
        amountPaid: total,
        paymentReceiptId: receiptId,
        cardSummary: `${brand} •••• ${last4}`,
        note: `Mock online payment of $${balanceDue.toFixed(2)} applied to your stay folio.`,
      });

      onPayBalanceOnline(
        activeReservation.id,
        balanceDue,
        { brand, last4, expiry: cardExpiry || '10/28' },
        receiptId,
        mail
      );

      setIsProcessingPay(false);
      setIsPaying(false);
      setActionNotice(`Mock payment of $${balanceDue.toFixed(2)} received (${receiptId}).`);
    }, 550);
  };

  const handleConfirmCancel = () => {
    if (!activeReservation || !activeGuest) return;
    const mail = buildMockEmailForCurrent('booking_cancelled', {
      note: 'Per our 48-hour policy, any mock payment collected is shown as refunded.',
    });
    onCancelBooking(activeReservation.id, mail);
    setConfirmingCancel(false);
    setActionNotice('Reservation cancelled and mock cancellation email queued.');
  };

  const latestEmailForBooking = activeReservation
    ? sentEmails.find((m) => m.confirmationCode === activeReservation.confirmationCode) || null
    : null;

  const currentTotal = activeReservation
    ? Number(
        (
          activeReservation.folio.roomCharges +
          activeReservation.folio.taxes +
          activeReservation.folio.incidentals.reduce((sum, i) => sum + i.amount, 0)
        ).toFixed(2)
      )
    : 0;
  const currentBalance = activeReservation
    ? Math.max(0, Number((currentTotal - activeReservation.folio.paymentsMade).toFixed(2)))
    : 0;
  const currentCategory = activeReservation
    ? ROOM_CATEGORIES.find((c) => c.type === activeReservation.requestedRoomType) || ROOM_CATEGORIES[0]
    : ROOM_CATEGORIES[0];

  return (
    <div
      className="fixed inset-0 bg-[#141917]/75 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Manage Your Fort Peck Hotel Booking"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F4EE] border border-[#DDD6C8] rounded-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl text-[#1F1D1A]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-[#DDD6C8] bg-[#EFEAE0]">
          <div>
            <p className="text-xs text-[#6B5D4F] font-medium">
              Self-Service Guest Portal · Synced Live with Front Desk
            </p>
            <h3 className="text-2xl font-serif font-semibold text-[#1B362D] mt-0.5">
              Manage Your Booking
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking manager"
            className="p-2 text-[#575148] hover:text-[#1B362D] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!activeReservation || !activeGuest ? (
            <form onSubmit={handleLookup} className="space-y-5 text-xs">
              <p className="text-sm text-[#4A453D] leading-relaxed">
                Enter your confirmation code to view your reservation, adjust dates or room
                preferences, settle your balance online, preview your confirmation email, or cancel.
              </p>

              {lookupError && (
                <div className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F5C2C7] text-[#9B1C1C] font-medium">
                  {lookupError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#575148] font-medium mb-1">
                    Confirmation Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FPH-3401"
                    value={lookupCode}
                    onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2.5 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
                <div>
                  <label className="block text-[#575148] font-medium mb-1">
                    Last Name or Email (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Caldwell"
                    value={lookupEmailOrLast}
                    onChange={(e) => setLookupEmailOrLast(e.target.value)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2.5 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Find Reservation</span>
              </button>

              {sampleReservations.length > 0 && (
                <div className="pt-4 border-t border-[#DDD6C8] space-y-2">
                  <p className="text-[11px] text-[#6B5D4F]">
                    Testing the booking manager? Load an active Fort Peck reservation:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sampleReservations.map((r) => {
                      const g = guests.find((guest) => guest.id === r.guestId);
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setLookupCode(r.confirmationCode);
                            setActiveResId(r.id);
                            setLookupError(null);
                          }}
                          className="px-3 py-1.5 bg-white border border-[#DDD6C8] hover:border-[#1B362D] rounded-lg text-[11px] text-[#1F1D1A] transition-colors"
                        >
                          <span className="font-mono font-semibold text-[#1B362D]">
                            {r.confirmationCode}
                          </span>{' '}
                          <span className="text-[#6B5D4F]">· {g?.fullName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </form>
          ) : (
            <div className="space-y-5 text-xs">
              {/* Back to search */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveResId(null);
                    setIsEditing(false);
                    setIsPaying(false);
                    setConfirmingCancel(false);
                    setActionNotice(null);
                  }}
                  className="text-[#575148] hover:text-[#1B362D] font-medium hover:underline underline-offset-4"
                >
                  ← Look up another booking
                </button>
                <span
                  className={`font-semibold capitalize ${
                    activeReservation.status === 'cancelled'
                      ? 'text-rose-700'
                      : activeReservation.status === 'checked_in'
                      ? 'text-emerald-700'
                      : 'text-[#9A6B3F]'
                  }`}
                >
                  Status: {activeReservation.status.replace('_', ' ')}
                </span>
              </div>

              {actionNotice && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{actionNotice}</span>
                </div>
              )}

              {/* Room Header Card */}
              <div className="bg-white border border-[#DDD6C8] rounded-xl overflow-hidden flex flex-col sm:flex-row">
                <div className="sm:w-44 aspect-[4/3] sm:aspect-auto bg-[#EFEAE0] shrink-0">
                  <img
                    src={ROOM_IMAGES[activeReservation.requestedRoomType].src}
                    alt={ROOM_IMAGES[activeReservation.requestedRoomType].alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-serif text-lg font-semibold text-[#1B362D]">
                      {currentCategory.name}
                    </h4>
                    <span className="font-mono font-semibold text-[#1B362D]">
                      {activeReservation.confirmationCode}
                    </span>
                  </div>
                  <p className="text-[#4A453D]">
                    {activeGuest.fullName} ·{' '}
                    <span className="font-mono text-[#6B5D4F]">{activeGuest.email}</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EFEAE0] text-[11px]">
                    <div>
                      <span className="text-[#6B5D4F] block">Stay Dates</span>
                      <span className="font-mono font-medium text-[#1F1D1A]">
                        {activeReservation.checkInDate} → {activeReservation.checkOutDate} (
                        {activeReservation.nights}N)
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6B5D4F] block">Assigned Room</span>
                      <span className="font-medium text-[#1F1D1A]">
                        {assignedRoom
                          ? `Room ${assignedRoom.number} (Floor ${assignedRoom.floor})`
                          : 'Assigned at Check-In'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-white border border-[#DDD6C8] rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-[#575148]">
                  <span>
                    Accommodation ({activeReservation.nights}N @ ${activeReservation.bookedRate}/night)
                    + 8% MT Tax
                  </span>
                  <span className="font-mono tabular-nums font-medium text-[#1F1D1A]">
                    ${currentTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>
                    Payments Applied
                    {activeReservation.paymentReceiptId
                      ? ` (${activeReservation.paymentReceiptId})`
                      : ''}
                  </span>
                  <span className="font-mono tabular-nums font-semibold">
                    -${activeReservation.folio.paymentsMade.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-[#1B362D] text-sm pt-2 border-t border-[#EFEAE0]">
                  <span>Remaining Balance</span>
                  <span className="font-mono tabular-nums">${currentBalance.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenEmailPreview(
                      latestEmailForBooking || buildMockEmailForCurrent('booking_confirmed')
                    )
                  }
                  className="px-3.5 py-2 bg-white border border-[#D4CCB8] hover:border-[#1B362D] text-[#1B362D] font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-[#9A6B3F]" />
                  <span>Preview Mock Email</span>
                </button>

                {activeReservation.status === 'confirmed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(!isEditing);
                        setIsPaying(false);
                        setConfirmingCancel(false);
                      }}
                      className="px-3.5 py-2 bg-white border border-[#D4CCB8] hover:border-[#1B362D] text-[#1B362D] font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#9A6B3F]" />
                      <span>Modify Stay</span>
                    </button>

                    {currentBalance > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsPaying(!isPaying);
                          setIsEditing(false);
                          setConfirmingCancel(false);
                        }}
                        className="px-3.5 py-2 bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Pay ${currentBalance.toFixed(2)} (Mock)</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmingCancel(true);
                        setIsEditing(false);
                        setIsPaying(false);
                      }}
                      className="px-3.5 py-2 text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 font-medium rounded-lg transition-colors ml-auto"
                    >
                      Cancel Booking
                    </button>
                  </>
                )}
              </div>

              {/* Inline Modify Stay Form */}
              {isEditing && activeReservation.status === 'confirmed' && (
                <form
                  onSubmit={handleSaveChanges}
                  className="bg-white border border-[#1B362D]/40 rounded-xl p-4 space-y-3"
                >
                  <h5 className="font-semibold text-[#1B362D] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#9A6B3F]" />
                    <span>Modify Dates, Room Style &amp; Notes</span>
                  </h5>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[#575148] mb-1">Arrival</label>
                      <input
                        type="date"
                        required
                        value={editCheckIn}
                        onChange={(e) => setEditCheckIn(e.target.value)}
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2.5 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[#575148] mb-1">Departure</label>
                      <input
                        type="date"
                        required
                        value={editCheckOut}
                        onChange={(e) => setEditCheckOut(e.target.value)}
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2.5 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[#575148] mb-1">Guests</label>
                      <select
                        value={editGuests}
                        onChange={(e) => setEditGuests(Number(e.target.value))}
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2.5 py-1.5"
                      >
                        <option value={1}>1 Guest</option>
                        <option value={2}>2 Guests</option>
                        <option value={3}>3 Guests</option>
                        <option value={4}>4 Guests</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#575148] mb-1">Room Style</label>
                    <select
                      value={editRoomType}
                      onChange={(e) => setEditRoomType(e.target.value as RoomType)}
                      className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2.5 py-1.5"
                    >
                      {ROOM_CATEGORIES.map((c) => (
                        <option key={c.type} value={c.type}>
                          {c.name} — ${c.rateFrom}/night
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#575148] mb-1">Special Requests</label>
                    <textarea
                      rows={2}
                      value={editRequests}
                      onChange={(e) => setEditRequests(e.target.value)}
                      className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2.5 py-1.5 resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 text-[#575148] hover:text-[#1F1D1A]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold rounded-lg"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              {/* Inline Mock Payment Form */}
              {isPaying && currentBalance > 0 && (
                <form
                  onSubmit={handleSettleMockPayment}
                  className="bg-white border border-[#1B362D]/40 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h5 className="font-semibold text-[#1B362D] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#9A6B3F]" />
                      <span>Mock Online Balance Payment</span>
                    </h5>
                    <span className="text-[11px] text-[#6B5D4F]">Demo only — no real charge</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[#575148] mb-1">Test Card Number</label>
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2.5 py-1.5 font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[#575148] mb-1">Exp</label>
                        <input
                          type="text"
                          required
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2 py-1.5 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[#575148] mb-1">CVC</label>
                        <input
                          type="text"
                          required
                          maxLength={4}
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-2 py-1.5 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsPaying(false)}
                      className="px-3 py-1.5 text-[#575148] hover:text-[#1F1D1A]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isProcessingPay}
                      className="px-4 py-1.5 bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold rounded-lg flex items-center gap-1.5"
                    >
                      {isProcessingPay ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <span>Pay ${currentBalance.toFixed(2)} Now</span>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Inline 2-Step Cancel Confirmation */}
              {confirmingCancel && activeReservation.status === 'confirmed' && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-start gap-2.5 text-rose-900">
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">
                        Cancel reservation {activeReservation.confirmationCode}?
                      </p>
                      <p className="text-rose-800 leading-relaxed">
                        Free cancellation applies up to 48 hours before arrival. Cancelling will
                        immediately release any pre-assigned room back to the Fort Peck front desk
                        and queue a mock cancellation email to {activeGuest.email}.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingCancel(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[#4A453D] bg-white border border-[#D8D0C0] rounded-lg"
                    >
                      Keep Reservation
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmCancel}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
                    >
                      Confirm Cancellation
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
