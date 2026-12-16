import React, { useState } from 'react';
import { Guest, MockEmailRecord, Reservation, Room, RoomType } from '../types/hotel';
import { HOTEL_PROFILE, ROOM_CATEGORIES } from '../data/hotelProfile';
import { ROOM_IMAGES } from '../data/roomImages';
import { TODAY_ISO } from '../data/mockHotelData';
import {
  Calendar,
  CheckCircle2,
  ArrowRight,
  X,
  Phone,
  CreditCard,
  Mail,
  Lock,
  Loader2,
  ClipboardList,
} from 'lucide-react';

interface PublicBookingModalProps {
  rooms: Room[];
  initialRoomType?: RoomType;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  onCompleteBooking: (guest: Guest, reservation: Reservation, mockEmail: MockEmailRecord) => void;
  onOpenEmailPreview: (email: MockEmailRecord) => void;
  onOpenManageBooking: (confirmationCode: string) => void;
  onSwitchToStaff: () => void;
  onClose: () => void;
}

function detectCardBrand(cardNumber: string): 'Visa' | 'Mastercard' | 'Amex' {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('34') || digits.startsWith('37')) return 'Amex';
  if (digits.startsWith('5')) return 'Mastercard';
  return 'Visa';
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export const PublicBookingModal: React.FC<PublicBookingModalProps> = ({
  rooms,
  initialRoomType = 'clawfoot_heritage',
  initialCheckIn = TODAY_ISO,
  initialCheckOut = '2026-12-17',
  initialGuests = 2,
  onCompleteBooking,
  onOpenEmailPreview,
  onOpenManageBooking,
  onSwitchToStaff,
  onClose,
}) => {
  const [checkInDate, setCheckInDate] = useState(initialCheckIn);
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut);
  const [guestsCount, setGuestsCount] = useState(initialGuests);
  const [roomType, setRoomType] = useState<RoomType>(initialRoomType);

  // Guest info
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hometown, setHometown] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Heritage stay preferences fed directly into the Staff Auto-Assignment Engine
  const [floorPreference, setFloorPreference] = useState<'ground' | 'upper' | 'any'>('any');
  const [bathPreference, setBathPreference] = useState<'clawfoot_tub' | 'walk_in_shower' | 'any'>(
    initialRoomType === 'clawfoot_heritage' || initialRoomType === 'engineers_suite'
      ? 'clawfoot_tub'
      : 'any'
  );
  const [viewPreference, setViewPreference] = useState<'lake' | 'lawn_wildlife' | 'refuge_pine' | 'any'>('any');
  const [quietRequired, setQuietRequired] = useState(false);
  const [porchAccessWanted, setPorchAccessWanted] = useState(initialRoomType === 'porch_garden');
  const [hypoallergenic, setHypoallergenic] = useState(false);

  // Mock Payment state
  const [paymentMode, setPaymentMode] = useState<'pay_now' | 'pay_at_desk'>('pay_now');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('10/28');
  const [cardCvc, setCardCvc] = useState('424');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);
  const [sentEmail, setSentEmail] = useState<MockEmailRecord | null>(null);

  const selectedMeta = ROOM_CATEGORIES.find((c) => c.type === roomType) || ROOM_CATEGORIES[0];

  const availableCountByType = (type: RoomType) =>
    rooms.filter((r) => r.type === type && r.status === 'available').length;

  const computeNights = () => {
    const start = new Date(checkInDate).getTime();
    const end = new Date(checkOutDate).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1;
    return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
  };

  const nights = computeNights();
  const roomCharges = selectedMeta.rateFrom * nights;
  const taxes = Number((roomCharges * HOTEL_PROFILE.lodgingTaxRate).toFixed(2));
  const totalAmount = Number((roomCharges + taxes).toFixed(2));

  const cardDigits = cardNumber.replace(/\D/g, '');
  const detectedBrand = detectCardBrand(cardDigits);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address for your mock confirmation.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setErrorMsg('Please enter a telephone number so our front desk can reach you.');
      return;
    }
    if (new Date(checkOutDate).getTime() <= new Date(checkInDate).getTime()) {
      setErrorMsg('Departure date must be after arrival date.');
      return;
    }

    if (paymentMode === 'pay_now') {
      if (cardDigits.length < 15) {
        setErrorMsg('Please enter a valid 15–16 digit test card number (or click Use Test Visa).');
        return;
      }
      if (!cardExpiry.trim() || cardCvc.trim().length < 3) {
        setErrorMsg('Please enter a test expiry date and 3–4 digit security code.');
        return;
      }
    }

    setIsProcessingPayment(true);

    setTimeout(() => {
      const guestId = `guest-web-${Date.now()}`;
      const confirmationCode = `FPH-${Math.floor(4000 + Math.random() * 5900)}`;
      const last4 = cardDigits.slice(-4) || '4242';
      const receiptId =
        paymentMode === 'pay_now' ? `TXN-FPH-${Math.floor(10000 + Math.random() * 89999)}` : undefined;
      const amountPaid = paymentMode === 'pay_now' ? totalAmount : 0;

      const newGuest: Guest = {
        id: guestId,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        vipTier: 'first_visit',
        stayCount: 1,
        hometown: hometown.trim() || 'Montana Visitor',
        idNumber: `WEB-PENDING-${Math.floor(1000 + Math.random() * 9000)}`,
        preferences: {
          floorPreference,
          quietRequired,
          viewPreference,
          bathPreference,
          porchAccessWanted,
          hypoallergenic,
          connectingRoomNeeded: false,
          earlyCheckInRequested: false,
          lateCheckOutRequested: false,
        },
        specialRequests: specialRequests.trim() || undefined,
        paymentMethod: {
          brand: detectedBrand,
          last4,
          expiry: cardExpiry.trim() || '10/28',
        },
      };

      const newReservation: Reservation = {
        id: `res-web-${Date.now()}`,
        confirmationCode,
        guestId: newGuest.id,
        checkInDate,
        checkOutDate,
        nights,
        guestsCount,
        requestedRoomType: roomType,
        bookedRate: selectedMeta.rateFrom,
        status: 'confirmed',
        source: 'direct_website',
        assignedRoomId: undefined,
        keysIssued: 0,
        paymentStatus: paymentMode === 'pay_now' ? 'paid_online' : 'pay_at_desk',
        paymentReceiptId: receiptId,
        folio: {
          roomCharges,
          taxes,
          incidentals: [],
          paymentsMade: amountPaid,
        },
      };

      const mockEmail: MockEmailRecord = {
        id: `mail-${Date.now()}`,
        to: newGuest.email,
        from: `reservations@fortpeckhotel.example`,
        subject: `Reservation Confirmed (${confirmationCode}) — The Fort Peck Hotel`,
        sentAt: new Date().toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        kind: 'booking_confirmed',
        confirmationCode,
        guestName: newGuest.fullName,
        roomType,
        roomName: selectedMeta.name,
        checkInDate,
        checkOutDate,
        nights,
        guestsCount,
        totalAmount,
        amountPaid,
        paymentReceiptId: receiptId,
        cardSummary: paymentMode === 'pay_now' ? `${detectedBrand} •••• ${last4}` : undefined,
        note:
          specialRequests.trim() ||
          'Use your confirmation code anytime under Manage Booking to adjust dates or requests.',
      };

      onCompleteBooking(newGuest, newReservation, mockEmail);
      setConfirmedReservation(newReservation);
      setSentEmail(mockEmail);
      setIsProcessingPayment(false);
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 bg-[#141917]/75 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Reserve a Room at Fort Peck Hotel"
    >
      <div className="bg-[#F7F4EE] border border-[#DDD6C8] rounded-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl text-[#1F1D1A]">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-[#DDD6C8] bg-[#EFEAE0]">
          <div>
            <p className="text-xs text-[#6B5D4F] font-medium">
              Direct Reservation · No Third-Party Booking Fees
            </p>
            <h3 className="text-2xl font-serif font-semibold text-[#1B362D] mt-0.5">
              {confirmedReservation ? 'Reservation Confirmed' : 'Reserve Your Stay'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reservation dialog"
            className="p-2 text-[#575148] hover:text-[#1B362D] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedReservation ? (
          <div className="p-6 space-y-5">
            <div className="rounded-lg overflow-hidden border border-[#DDD6C8] bg-[#E6DFD2]">
              <div className="relative h-44 sm:h-48 w-full overflow-hidden">
                <img
                  src={ROOM_IMAGES[roomType].src}
                  alt={ROOM_IMAGES[roomType].alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141917]/75 via-[#141917]/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-[#F7F4EE]">
                  <div>
                    <p className="font-serif font-semibold text-base leading-tight">
                      {selectedMeta.name}
                    </p>
                    <p className="text-[11px] text-[#E6DFD2] mt-0.5">
                      {selectedMeta.bedding} · {ROOM_IMAGES[roomType].sqFt}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#F3EFE6] tabular-nums shrink-0">
                    ${selectedMeta.rateFrom}/night
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4 bg-[#EFEAE0] border border-[#DDD6C8] p-4 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-[#1B362D] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1B362D]">
                  We look forward to welcoming you to Fort Peck, {fullName}.
                </p>
                <p className="text-xs text-[#575148] leading-relaxed">
                  {confirmedReservation.paymentStatus === 'paid_online'
                    ? `Mock payment of $${totalAmount.toFixed(2)} authorized (${confirmedReservation.paymentReceiptId}). Your booking is live on our Front Desk Ledger.`
                    : `Your reservation is held for pay-at-desk arrival and queued for room assignment on our Front Desk Ledger.`}
                </p>
              </div>
            </div>

            {/* Mock Email Dispatch Banner */}
            {sentEmail && (
              <div className="bg-white border border-[#DDD6C8] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mail className="w-4 h-4 text-[#9A6B3F] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold text-[#1B362D] block">
                      Mock confirmation email queued
                    </span>
                    <span className="text-[#6B5D4F] truncate block font-mono text-[11px]">
                      To: {sentEmail.to}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenEmailPreview(sentEmail)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#1B362D] bg-[#FAF8F4] border border-[#D8D0C0] hover:border-[#1B362D] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Preview Mock Email
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-y border-[#DDD6C8] py-4 text-xs">
              <div>
                <span className="text-[#6B5D4F] block">Confirmation Code</span>
                <span className="font-mono font-semibold text-base text-[#1B362D] tabular-nums">
                  {confirmedReservation.confirmationCode}
                </span>
              </div>
              <div>
                <span className="text-[#6B5D4F] block">Stay Dates</span>
                <span className="font-mono font-medium text-[#1F1D1A] tabular-nums">
                  {confirmedReservation.checkInDate} → {confirmedReservation.checkOutDate}
                </span>
              </div>
              <div>
                <span className="text-[#6B5D4F] block">Room Style</span>
                <span className="font-medium text-[#1F1D1A]">{selectedMeta.name}</span>
              </div>
              <div>
                <span className="text-[#6B5D4F] block">Payment Status</span>
                <span
                  className={`font-semibold ${
                    confirmedReservation.paymentStatus === 'paid_online'
                      ? 'text-emerald-700'
                      : 'text-[#9A6B3F]'
                  }`}
                >
                  {confirmedReservation.paymentStatus === 'paid_online'
                    ? `Paid Online ($${totalAmount.toFixed(2)})`
                    : `Pay at Desk ($${totalAmount.toFixed(2)})`}
                </span>
              </div>
              <div>
                <span className="text-[#6B5D4F] block">Check-In Time</span>
                <span className="font-medium text-[#1F1D1A]">{HOTEL_PROFILE.contact.checkInTime}</span>
              </div>
              <div>
                <span className="text-[#6B5D4F] block">Front Desk Line</span>
                <span className="font-mono text-[#1F1D1A]">{HOTEL_PROFILE.contact.directPhone}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    const code = confirmedReservation.confirmationCode;
                    onClose();
                    onOpenManageBooking(code);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-[#1B362D] bg-white border border-[#CFC6B4] rounded-lg hover:bg-[#EFEAE0] transition-colors flex items-center gap-1.5"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-[#9A6B3F]" />
                  <span>Manage Booking</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSwitchToStaff();
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-[#575148] hover:text-[#1B362D] transition-colors flex items-center gap-1"
                >
                  <span>Staff Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] hover:bg-[#142821] rounded-lg transition-colors"
              >
                Return to Hotel Website
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6 text-sm">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F5C2C7] text-[#9B1C1C] text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {/* Step 1: Dates & Room Selection */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#575148] mb-1">Arrival Date</label>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#575148] mb-1">Departure Date</label>
                  <input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#575148] mb-1">Guests</label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  >
                    <option value={1}>1 Guest</option>
                    <option value={2}>2 Guests</option>
                    <option value={3}>3 Guests</option>
                    <option value={4}>4 Guests</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#575148] mb-1.5">
                  Accommodation Style
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {ROOM_CATEGORIES.map((cat) => {
                    const liveAvail = availableCountByType(cat.type);
                    const isSelected = roomType === cat.type;
                    const roomImg = ROOM_IMAGES[cat.type];
                    return (
                      <button
                        key={cat.type}
                        type="button"
                        onClick={() => {
                          setRoomType(cat.type);
                          if (cat.type === 'clawfoot_heritage' || cat.type === 'engineers_suite') {
                            setBathPreference('clawfoot_tub');
                          }
                          if (cat.type === 'porch_garden') {
                            setPorchAccessWanted(true);
                            setFloorPreference('ground');
                          }
                        }}
                        className={`text-left p-2.5 rounded-lg border transition-colors flex items-center justify-between gap-3 group ${
                          isSelected
                            ? 'bg-white border-[#1B362D] ring-1 ring-[#1B362D]'
                            : 'bg-[#FBF9F5] border-[#DDD6C8] hover:border-[#9A6B3F]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-20 sm:w-24 aspect-[4/3] rounded-md overflow-hidden bg-[#E6DFD2] shrink-0 border border-[#DDD6C8]/80">
                            <img
                              src={roomImg.src}
                              alt={roomImg.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-serif font-semibold text-sm text-[#1B362D] truncate">
                              {cat.name}
                            </div>
                            <div className="text-xs text-[#6B5D4F] mt-0.5 line-clamp-1">
                              {cat.bedding} · {cat.bath} · {roomImg.sqFt}
                            </div>
                            <div className="text-[11px] mt-0.5">
                              <span className={liveAvail > 0 ? 'text-[#1B362D] font-medium' : 'text-[#9A6B3F]'}>
                                {liveAvail > 0 ? `${liveAvail} ready today` : 'Reserve for upcoming dates'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 pl-1">
                          <span className="font-mono font-semibold text-sm text-[#1F1D1A] tabular-nums">
                            ${cat.rateFrom}
                          </span>
                          <span className="block text-[11px] text-[#6B5D4F]">/ night</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 2: Stay Preferences */}
            <div className="space-y-3 pt-4 border-t border-[#DDD6C8]">
              <div>
                <h4 className="text-xs font-semibold text-[#1B362D]">
                  Room Preferences (Matched Automatically at Check-In)
                </h4>
                <p className="text-[11px] text-[#6B5D4F]">
                  Our reception desk uses your choices below to pair you with the best available 1934 chalet room.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[#575148] mb-1">Floor Level</label>
                  <select
                    value={floorPreference}
                    onChange={(e) => setFloorPreference(e.target.value as any)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-2.5 py-2 text-xs text-[#1F1D1A]"
                  >
                    <option value="any">No Preference</option>
                    <option value="ground">Floor 1 (Ground / No Stairs)</option>
                    <option value="upper">Floor 2 (Upper Chalet Dormers)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#575148] mb-1">Bath Style</label>
                  <select
                    value={bathPreference}
                    onChange={(e) => setBathPreference(e.target.value as any)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-2.5 py-2 text-xs text-[#1F1D1A]"
                  >
                    <option value="any">No Preference</option>
                    <option value="clawfoot_tub">Original Clawfoot Tub</option>
                    <option value="walk_in_shower">Walk-In Shower</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#575148] mb-1">Scenery View</label>
                  <select
                    value={viewPreference}
                    onChange={(e) => setViewPreference(e.target.value as any)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-2.5 py-2 text-xs text-[#1F1D1A]"
                  >
                    <option value="any">No Preference</option>
                    <option value="lawn_wildlife">Front Lawn &amp; Grazing Deer</option>
                    <option value="lake">Fort Peck Lake Vista</option>
                    <option value="refuge_pine">Wildlife Refuge &amp; Pines</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs text-[#3D3831]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quietRequired}
                    onChange={(e) => setQuietRequired(e.target.checked)}
                    className="accent-[#1B362D]"
                  />
                  <span>Quiet end-of-hallway placement</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={porchAccessWanted}
                    onChange={(e) => setPorchAccessWanted(e.target.checked)}
                    className="accent-[#1B362D]"
                  />
                  <span>Near rocking-chair front porch</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hypoallergenic}
                    onChange={(e) => setHypoallergenic(e.target.checked)}
                    className="accent-[#1B362D]"
                  />
                  <span>Feather-free bedding</span>
                </label>
              </div>
            </div>

            {/* Step 3: Guest Contact Information */}
            <div className="space-y-3 pt-4 border-t border-[#DDD6C8]">
              <h4 className="text-xs font-semibold text-[#1B362D]">Guest Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#575148] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Clara Bennett"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (!cardHolder) setCardHolder(e.target.value);
                    }}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
                <div>
                  <label className="block text-[#575148] mb-1">Hometown / City</label>
                  <input
                    type="text"
                    placeholder="e.g. Billings, MT"
                    value={hometown}
                    onChange={(e) => setHometown(e.target.value)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
                <div>
                  <label className="block text-[#575148] mb-1">Email Address (for mock email) *</label>
                  <input
                    type="email"
                    required
                    placeholder="guest@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
                <div>
                  <label className="block text-[#575148] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="(406) 555-0199"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#575148] mb-1">
                  Arrival Notes or Special Requests
                </label>
                <textarea
                  rows={2}
                  placeholder="Boat trailer parking, Fort Peck Theatre evening arrival, dining room notes..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D] resize-none"
                />
              </div>
            </div>

            {/* Step 4: Mock Payment */}
            <div className="space-y-3 pt-4 border-t border-[#DDD6C8]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#1B362D] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#9A6B3F]" />
                    <span>Payment Method</span>
                  </h4>
                  <p className="text-[11px] text-[#6B5D4F]">
                    Simulated demo payment — no real card is charged.
                  </p>
                </div>

                <div className="flex bg-[#EFEAE0] border border-[#DDD6C8] rounded-lg p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('pay_now')}
                    className={`px-3 py-1 rounded-md font-medium transition-colors ${
                      paymentMode === 'pay_now'
                        ? 'bg-[#1B362D] text-[#F7F4EE]'
                        : 'text-[#575148] hover:text-[#1B362D]'
                    }`}
                  >
                    Pay Now (Mock)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode('pay_at_desk')}
                    className={`px-3 py-1 rounded-md font-medium transition-colors ${
                      paymentMode === 'pay_at_desk'
                        ? 'bg-[#1B362D] text-[#F7F4EE]'
                        : 'text-[#575148] hover:text-[#1B362D]'
                    }`}
                  >
                    Pay at Front Desk
                  </button>
                </div>
              </div>

              {paymentMode === 'pay_now' ? (
                <div className="bg-white border border-[#DDD6C8] rounded-lg p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#575148] font-medium flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-[#9A6B3F]" />
                      <span>Demo Card Details ({detectedBrand})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCardNumber('4242 4242 4242 4242');
                        setCardExpiry('10/28');
                        setCardCvc('424');
                      }}
                      className="text-[11px] font-medium text-[#9A6B3F] hover:text-[#1B362D] hover:underline"
                    >
                      Fill Test Visa
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#6B5D4F] mb-1">Name on Card</label>
                      <input
                        type="text"
                        placeholder="Clara Bennett"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[#6B5D4F] mb-1">Card Number</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#6B5D4F] mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="10/28"
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[#6B5D4F] mb-1">CVC</label>
                      <input
                        type="text"
                        maxLength={4}
                        inputMode="numeric"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                        placeholder="424"
                        className="w-full bg-[#FAF8F4] border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D] focus:bg-white"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-[#DDD6C8] rounded-lg p-3.5 text-xs text-[#575148] leading-relaxed">
                  No online payment is collected today. Settle your balance at the Fort Peck front
                  desk upon check-in. Free cancellation up to 48 hours before arrival.
                </div>
              )}
            </div>

            {/* Summary & Submit */}
            <div className="bg-[#EFEAE0] border border-[#DDD6C8] rounded-lg p-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#575148]">
                <span>
                  {selectedMeta.name} × {nights} {nights === 1 ? 'night' : 'nights'}
                </span>
                <span className="font-mono tabular-nums">${roomCharges.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#575148]">
                <span>Montana Lodging Facility Tax (8%)</span>
                <span className="font-mono tabular-nums">${taxes.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#1B362D] text-sm pt-2 border-t border-[#DDD6C8]">
                <span>
                  {paymentMode === 'pay_now'
                    ? 'Total to Pay Now (Mock)'
                    : 'Estimated Total (Pay at Check-In)'}
                </span>
                <span className="font-mono tabular-nums">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-xs text-[#6B5D4F]">
                <Phone className="w-3.5 h-3.5 text-[#9A6B3F]" />
                <span>Prefer phone? Call {HOTEL_PROFILE.contact.directPhone}</span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs text-[#575148] hover:text-[#1F1D1A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingPayment}
                  className="px-6 py-2.5 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] hover:bg-[#142821] disabled:bg-[#5E736B] rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  {isProcessingPayment ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Authorizing Mock Payment...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {paymentMode === 'pay_now'
                          ? `Pay $${totalAmount.toFixed(2)} & Confirm`
                          : 'Confirm Direct Reservation'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
