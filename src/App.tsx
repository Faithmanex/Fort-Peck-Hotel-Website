import React, { useState, useEffect } from 'react';
import {
  INITIAL_GUESTS,
  INITIAL_MAINTENANCE_REQUESTS,
  INITIAL_RESERVATIONS,
  INITIAL_ROOMS,
  INITIAL_STAFF,
  TODAY_ISO,
} from './data/mockHotelData';
import {
  FolioItem,
  Guest,
  MaintenanceRequest,
  MaintenanceStaff,
  MaintenanceStatus,
  MockEmailRecord,
  Reservation,
  Room,
  RoomStatus,
  RoomType,
} from './types/hotel';
import { PublicWebsite } from './components/PublicWebsite';
import { PublicBookingModal } from './components/PublicBookingModal';
import { ManageBookingModal } from './components/ManageBookingModal';
import { MockEmailModal } from './components/MockEmailModal';
import { GuestIssueModal } from './components/GuestIssueModal';
import { TopNav, StaffTab } from './components/TopNav';
import { StatsBar } from './components/StatsBar';
import { FrontDeskArrivals } from './components/FrontDeskArrivals';
import { RoomStatusTracker } from './components/RoomStatusTracker';
import { AutoAssignmentOptimizer } from './components/AutoAssignmentOptimizer';
import { MaintenanceModule } from './components/MaintenanceModule';
import { CheckInModal } from './components/CheckInModal';
import { CheckOutModal } from './components/CheckOutModal';
import { WalkInModal } from './components/WalkInModal';
import { KeycardEncoderModal } from './components/KeycardEncoderModal';
import { FolioReceiptModal } from './components/FolioReceiptModal';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

const STORAGE_KEY = 'fort_peck_hotel_state_v1';

interface PersistedHotelState {
  rooms: Room[];
  guests: Guest[];
  reservations: Reservation[];
  maintenanceRequests: MaintenanceRequest[];
}

function loadInitialState(): PersistedHotelState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedHotelState;
      if (
        Array.isArray(parsed.rooms) &&
        parsed.rooms.length > 0 &&
        Array.isArray(parsed.guests) &&
        Array.isArray(parsed.reservations) &&
        Array.isArray(parsed.maintenanceRequests)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to seeded Fort Peck Hotel data
  }

  return {
    rooms: INITIAL_ROOMS,
    guests: INITIAL_GUESTS,
    reservations: INITIAL_RESERVATIONS,
    maintenanceRequests: INITIAL_MAINTENANCE_REQUESTS,
  };
}

export default function App() {
  const [initialData] = useState<PersistedHotelState>(() => loadInitialState());

  const [rooms, setRooms] = useState<Room[]>(initialData.rooms);
  const [guests, setGuests] = useState<Guest[]>(initialData.guests);
  const [reservations, setReservations] = useState<Reservation[]>(initialData.reservations);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>(
    initialData.maintenanceRequests
  );
  const [staff] = useState<MaintenanceStaff[]>(INITIAL_STAFF);

  // Dual-mode switcher: Public Hotel Website vs Staff Reception Portal
  const [portalMode, setPortalMode] = useState<'public' | 'staff'>('public');
  const [activeStaffTab, setActiveStaffTab] = useState<StaffTab>('reception');

  // Public website modals
  const [bookingPrefill, setBookingPrefill] = useState<{
    roomType?: RoomType;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  } | null>(null);
  const [manageBookingCode, setManageBookingCode] = useState<string | null>(null);
  const [sentEmails, setSentEmails] = useState<MockEmailRecord[]>([]);
  const [previewedEmail, setPreviewedEmail] = useState<MockEmailRecord | null>(null);
  const [isGuestIssueOpen, setIsGuestIssueOpen] = useState(false);

  // Staff portal modals
  const [checkInModalRes, setCheckInModalRes] = useState<Reservation | null>(null);
  const [checkOutModalRes, setCheckOutModalRes] = useState<Reservation | null>(null);
  const [folioModalRes, setFolioModalRes] = useState<Reservation | null>(null);
  const [keyModalRes, setKeyModalRes] = useState<Reservation | null>(null);
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [preselectedRoomForTicket, setPreselectedRoomForTicket] = useState<Room | null>(null);

  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'alert';
  } | null>(null);

  // Persist live state to localStorage
  useEffect(() => {
    try {
      const payload: PersistedHotelState = {
        rooms,
        guests,
        reservations,
        maintenanceRequests,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [rooms, guests, reservations, maintenanceRequests]);

  const showToast = (text: string, type: 'success' | 'alert' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleResetDemoData = () => {
    setRooms(INITIAL_ROOMS);
    setGuests(INITIAL_GUESTS);
    setReservations(INITIAL_RESERVATIONS);
    setMaintenanceRequests(INITIAL_MAINTENANCE_REQUESTS);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Restored initial Fort Peck Hotel ledger and 24-room inventory.', 'success');
  };

  // Public Website -> Direct Reservation writes straight into shared Reservations & Guests
  const handleCompletePublicBooking = (
    newGuest: Guest,
    newReservation: Reservation,
    mockEmail: MockEmailRecord
  ) => {
    setGuests((prev) => [newGuest, ...prev]);
    setReservations((prev) => [newReservation, ...prev]);
    setSentEmails((prev) => [mockEmail, ...prev]);
    showToast(
      `Booking ${newReservation.confirmationCode} confirmed & mock email queued for ${newGuest.email}.`,
      'success'
    );
  };

  const handleModifyGuestBooking = (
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
  ) => {
    const targetRes = reservations.find((r) => r.id === reservationId);
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              checkInDate: updates.checkInDate,
              checkOutDate: updates.checkOutDate,
              nights: updates.nights,
              guestsCount: updates.guestsCount,
              requestedRoomType: updates.requestedRoomType,
              bookedRate: updates.bookedRate,
              folio: {
                ...r.folio,
                roomCharges: updates.roomCharges,
                taxes: updates.taxes,
              },
            }
          : r
      )
    );
    if (targetRes) {
      setGuests((prev) =>
        prev.map((g) =>
          g.id === targetRes.guestId ? { ...g, specialRequests: updates.specialRequests } : g
        )
      );
    }
    setSentEmails((prev) => [mockEmail, ...prev]);
    showToast(`Booking ${mockEmail.confirmationCode} updated & mock email sent.`, 'success');
  };

  const handlePayGuestBalanceOnline = (
    reservationId: string,
    amount: number,
    cardSummary: { brand: 'Visa' | 'Mastercard' | 'Amex'; last4: string; expiry: string },
    receiptId: string,
    mockEmail: MockEmailRecord
  ) => {
    const targetRes = reservations.find((r) => r.id === reservationId);
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              paymentStatus: 'paid_online',
              paymentReceiptId: receiptId,
              folio: {
                ...r.folio,
                paymentsMade: Number((r.folio.paymentsMade + amount).toFixed(2)),
              },
            }
          : r
      )
    );
    if (targetRes) {
      setGuests((prev) =>
        prev.map((g) =>
          g.id === targetRes.guestId ? { ...g, paymentMethod: cardSummary } : g
        )
      );
    }
    setSentEmails((prev) => [mockEmail, ...prev]);
    showToast(`Mock payment $${amount.toFixed(2)} applied (${receiptId}).`, 'success');
  };

  const handleCancelGuestBooking = (reservationId: string, mockEmail: MockEmailRecord) => {
    const targetRes = reservations.find((r) => r.id === reservationId);
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              status: 'cancelled',
              assignedRoomId: undefined,
              paymentStatus: r.folio.paymentsMade > 0 ? 'refunded' : r.paymentStatus,
            }
          : r
      )
    );
    if (targetRes?.assignedRoomId) {
      setRooms((prev) =>
        prev.map((rm) =>
          rm.id === targetRes.assignedRoomId
            ? { ...rm, assignedReservationId: undefined }
            : rm
        )
      );
    }
    setSentEmails((prev) => [mockEmail, ...prev]);
    showToast(`Booking ${mockEmail.confirmationCode} cancelled & mock email sent.`, 'alert');
  };

  // Room status updates (e.g. Needs Cleaning -> Available)
  const handleUpdateRoomStatus = (roomId: string, newStatus: RoomStatus, notes?: string) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        const isNowAvailable = newStatus === 'available';
        const isNowNeedsCleaning = newStatus === 'needs_cleaning';

        return {
          ...r,
          status: newStatus,
          housekeepingStatus: isNowAvailable
            ? 'clean'
            : isNowNeedsCleaning
            ? 'dirty'
            : r.housekeepingStatus,
          lastCleanedTime: isNowAvailable
            ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : r.lastCleanedTime,
          currentGuestId: isNowAvailable ? undefined : r.currentGuestId,
          maintenanceNote: notes || r.maintenanceNote,
        };
      })
    );

    const room = rooms.find((r) => r.id === roomId);
    if (newStatus === 'available') {
      showToast(`Room ${room?.number} marked “Available” and released for assignment.`, 'success');
    } else {
      showToast(`Room ${room?.number} updated to “${newStatus.replace('_', ' ')}”.`, 'alert');
    }
  };

  // Automated Room Assignment Engine Batch Apply
  const handleApplyBatchAssignments = (
    assignments: Array<{ reservationId: string; roomId: string }>
  ) => {
    setReservations((prev) =>
      prev.map((res) => {
        const match = assignments.find((a) => a.reservationId === res.id);
        if (!match) return res;
        return { ...res, assignedRoomId: match.roomId, autoAssigned: true };
      })
    );

    setRooms((prev) =>
      prev.map((room) => {
        const match = assignments.find((a) => a.roomId === room.id);
        if (!match) return room;
        return { ...room, assignedReservationId: match.reservationId };
      })
    );

    showToast(`Assigned optimal Available rooms for ${assignments.length} arrivals.`, 'success');
  };

  const handleSingleAssign = (reservationId: string, roomId: string) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === reservationId ? { ...r, assignedRoomId: roomId || undefined } : r))
    );

    setRooms((prev) =>
      prev.map((r) => {
        if (roomId && r.id === roomId) {
          return { ...r, assignedReservationId: reservationId };
        }
        if (r.assignedReservationId === reservationId && r.id !== roomId) {
          return { ...r, assignedReservationId: undefined };
        }
        return r;
      })
    );

    const assignedRoom = rooms.find((r) => r.id === roomId);
    if (assignedRoom) {
      showToast(`Room ${assignedRoom.number} assigned to arrival.`, 'success');
    } else {
      showToast('Room assignment cleared.', 'alert');
    }
  };

  // Express Check-In
  const handleConfirmCheckIn = (
    reservationId: string,
    assignedRoomId: string,
    keysCount: number,
    entryPin: string
  ) => {
    const res = reservations.find((r) => r.id === reservationId);
    const room = rooms.find((r) => r.id === assignedRoomId);
    if (!res || !room) return;

    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              status: 'checked_in',
              assignedRoomId,
              keysIssued: keysCount,
              brassKeyTag: `BRASS-${room.number}`,
              lodgeEntryCode: entryPin,
              actualCheckInTime: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
            }
          : r
      )
    );

    setRooms((prev) =>
      prev.map((r) =>
        r.id === assignedRoomId
          ? {
              ...r,
              status: 'occupied',
              currentGuestId: res.guestId,
              assignedReservationId: undefined,
            }
          : r
      )
    );

    const guest = guests.find((g) => g.id === res.guestId);
    showToast(`Checked in ${guest?.fullName} to Room ${room.number}.`, 'success');
  };

  // Express Check-Out (vacated room automatically moves to 'needs_cleaning')
  const handleConfirmCheckOut = (
    reservationId: string,
    roomId: string,
    updatedFolioItems?: FolioItem[]
  ) => {
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== reservationId) return r;
        const finalIncidentals = updatedFolioItems || r.folio.incidentals;
        return {
          ...r,
          status: 'checked_out',
          actualCheckOutTime: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          folio: {
            ...r.folio,
            incidentals: finalIncidentals,
            paymentsMade:
              r.folio.roomCharges +
              r.folio.taxes +
              finalIncidentals.reduce((sum, i) => sum + i.amount, 0),
          },
        };
      })
    );

    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              status: 'needs_cleaning',
              housekeepingStatus: 'dirty',
              currentGuestId: undefined,
              assignedReservationId: undefined,
            }
          : r
      )
    );

    const room = rooms.find((r) => r.id === roomId);
    showToast(
      `Check-out complete. Room ${room?.number} updated to “Needs Cleaning”.`,
      'success'
    );
  };

  // Walk-In Guest Check-In
  const handleConfirmWalkIn = (newGuest: Guest, newRes: Reservation, room: Room) => {
    setGuests((prev) => [newGuest, ...prev]);
    setReservations((prev) => [newRes, ...prev]);

    setRooms((prev) =>
      prev.map((r) =>
        r.id === room.id
          ? {
              ...r,
              status: 'occupied',
              currentGuestId: newGuest.id,
            }
          : r
      )
    );

    showToast(`Walk-in guest ${newGuest.fullName} checked into Room ${room.number}.`, 'success');
  };

  // Maintenance Requests (Shared by Staff Portal & Public Guest Issue Modal)
  const handleAddMaintenanceRequest = (
    requestData: Omit<MaintenanceRequest, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt'>
  ) => {
    const ticketNum = `FPH-${Math.floor(1050 + Math.random() * 8900)}`;
    const timestamp = `${TODAY_ISO} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const newTicket: MaintenanceRequest = {
      ...requestData,
      id: `mnt-${Date.now()}`,
      ticketNumber: ticketNum,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setMaintenanceRequests((prev) => [newTicket, ...prev]);

    if (newTicket.blocksRoomOccupancy && newTicket.roomId) {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === newTicket.roomId
            ? {
                ...r,
                status: 'maintenance',
                maintenanceNote: `${newTicket.ticketNumber}: ${newTicket.title}`,
                activeMaintenanceTicketId: newTicket.id,
              }
            : r
        )
      );
      showToast(
        `Ticket ${ticketNum} logged. Room ${newTicket.roomNumber} locked as Out-of-Order.`,
        'alert'
      );
    } else {
      showToast(`Maintenance ticket ${ticketNum} dispatched.`, 'success');
    }
  };

  const handleUpdateMaintenanceStatus = (
    ticketId: string,
    newStatus: MaintenanceStatus,
    resolutionNotes?: string,
    releaseRoomStatus: 'available' | 'needs_cleaning' = 'available'
  ) => {
    const ticket = maintenanceRequests.find((t) => t.id === ticketId);
    if (!ticket) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMaintenanceRequests((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: newStatus,
              resolutionNotes: resolutionNotes || t.resolutionNotes,
              resolvedAt: newStatus === 'resolved' ? `${TODAY_ISO} ${nowTime}` : undefined,
              updatedAt: nowTime,
            }
          : t
      )
    );

    if (newStatus === 'resolved' && ticket.roomId) {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === ticket.roomId
            ? {
                ...r,
                status: releaseRoomStatus,
                housekeepingStatus: releaseRoomStatus === 'available' ? 'clean' : 'dirty',
                maintenanceNote: undefined,
                activeMaintenanceTicketId: undefined,
              }
            : r
        )
      );
      showToast(
        `Ticket ${ticket.ticketNumber} resolved. Room ${ticket.roomNumber} set to “${
          releaseRoomStatus === 'available' ? 'Available' : 'Needs Cleaning'
        }”.`,
        'success'
      );
    } else {
      showToast(
        `Ticket ${ticket.ticketNumber} updated to ${newStatus.replace('_', ' ')}.`,
        'success'
      );
    }
  };

  const handleAssignStaff = (ticketId: string, staffId: string, staffName: string) => {
    setMaintenanceRequests((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              assignedStaffId: staffId,
              assignedStaffName: staffName,
              status: t.status === 'open' ? 'in_progress' : t.status,
            }
          : t
      )
    );
    showToast(`Work order assigned to ${staffName}.`, 'success');
  };

  const handleUpdateKeys = (reservationId: string, count: number, pin: string) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId ? { ...r, keysIssued: count, lodgeEntryCode: pin } : r
      )
    );
    showToast(`Updated brass key ledger (${count} issued) & porch entry PIN.`, 'success');
  };

  const unassignedCount = reservations.filter(
    (r) => r.status === 'confirmed' && !r.assignedRoomId
  ).length;
  const openTicketsCount = maintenanceRequests.filter(
    (m) => m.status === 'open' || m.status === 'in_progress'
  ).length;

  return (
    <>
      {portalMode === 'public' ? (
        <PublicWebsite
          rooms={rooms}
          onOpenBooking={(opts) => setBookingPrefill(opts || {})}
          onOpenManageBooking={(code) => setManageBookingCode(code ?? '')}
          onOpenGuestIssue={() => setIsGuestIssueOpen(true)}
          onSwitchToStaffPortal={() => {
            setPortalMode('staff');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        <div className="min-h-screen bg-[#F6F3EC] text-[#1F1D1A] flex flex-col selection:bg-[#1B362D]/15 selection:text-[#1B362D]">
          <TopNav
            activeTab={activeStaffTab}
            setActiveTab={setActiveStaffTab}
            onOpenWalkIn={() => setIsWalkInModalOpen(true)}
            onSwitchToPublicWebsite={() => {
              setPortalMode('public');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            openTicketsCount={openTicketsCount}
            unassignedCount={unassignedCount}
          />

          <StatsBar
            rooms={rooms}
            reservations={reservations}
            maintenanceRequests={maintenanceRequests}
            onResetDemoData={handleResetDemoData}
          />

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {activeStaffTab === 'reception' && (
              <FrontDeskArrivals
                reservations={reservations}
                guests={guests}
                rooms={rooms}
                onOpenCheckInModal={(res) => setCheckInModalRes(res)}
                onOpenCheckOutModal={(res) => setCheckOutModalRes(res)}
                onOpenFolioModal={(res) => setFolioModalRes(res)}
                onOpenKeyModal={(res) => setKeyModalRes(res)}
                onOpenWalkIn={() => setIsWalkInModalOpen(true)}
                onNavigateToOptimizer={() => setActiveStaffTab('optimizer')}
              />
            )}

            {activeStaffTab === 'room_tracker' && (
              <RoomStatusTracker
                rooms={rooms}
                guests={guests}
                reservations={reservations}
                maintenanceRequests={maintenanceRequests}
                onUpdateRoomStatus={handleUpdateRoomStatus}
                onOpenReportIssueForRoom={(room) => {
                  setPreselectedRoomForTicket(room);
                  setActiveStaffTab('maintenance');
                  setIsNewTicketModalOpen(true);
                }}
              />
            )}

            {activeStaffTab === 'optimizer' && (
              <AutoAssignmentOptimizer
                reservations={reservations}
                guests={guests}
                rooms={rooms}
                onApplyAssignments={handleApplyBatchAssignments}
                onSingleAssign={handleSingleAssign}
                onNavigateToRoomTracker={() => setActiveStaffTab('room_tracker')}
              />
            )}

            {activeStaffTab === 'maintenance' && (
              <MaintenanceModule
                maintenanceRequests={maintenanceRequests}
                staff={staff}
                rooms={rooms}
                onAddRequest={handleAddMaintenanceRequest}
                onUpdateStatus={handleUpdateMaintenanceStatus}
                onAssignStaff={handleAssignStaff}
                isCreateModalOpen={isNewTicketModalOpen}
                setIsCreateModalOpen={setIsNewTicketModalOpen}
                preselectedRoom={preselectedRoomForTicket}
              />
            )}
          </main>
        </div>
      )}

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 no-print">
          <div
            className={`px-4 py-3 rounded-xl border shadow-lg flex items-center gap-3 text-xs font-medium bg-white ${
              toastMessage.type === 'success'
                ? 'border-emerald-300 text-[#1B362D]'
                : 'border-amber-300 text-[#1F1D1A]'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="text-[#8A7D6D] hover:text-[#1F1D1A] ml-2"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Public Modals */}
      {bookingPrefill !== null && (
        <PublicBookingModal
          rooms={rooms}
          initialRoomType={bookingPrefill.roomType}
          initialCheckIn={bookingPrefill.checkIn}
          initialCheckOut={bookingPrefill.checkOut}
          initialGuests={bookingPrefill.guests}
          onCompleteBooking={handleCompletePublicBooking}
          onOpenEmailPreview={(mail) => setPreviewedEmail(mail)}
          onOpenManageBooking={(code) => setManageBookingCode(code)}
          onSwitchToStaff={() => {
            setPortalMode('staff');
            setActiveStaffTab('optimizer');
          }}
          onClose={() => setBookingPrefill(null)}
        />
      )}

      {manageBookingCode !== null && (
        <ManageBookingModal
          initialCode={manageBookingCode}
          reservations={reservations}
          guests={guests}
          rooms={rooms}
          sentEmails={sentEmails}
          onModifyBooking={handleModifyGuestBooking}
          onPayBalanceOnline={handlePayGuestBalanceOnline}
          onCancelBooking={handleCancelGuestBooking}
          onOpenEmailPreview={(mail) => setPreviewedEmail(mail)}
          onClose={() => setManageBookingCode(null)}
        />
      )}

      {previewedEmail && (
        <MockEmailModal email={previewedEmail} onClose={() => setPreviewedEmail(null)} />
      )}

      {isGuestIssueOpen && (
        <GuestIssueModal
          rooms={rooms}
          onSubmitGuestRequest={handleAddMaintenanceRequest}
          onSwitchToMaintenance={() => {
            setPortalMode('staff');
            setActiveStaffTab('maintenance');
          }}
          onClose={() => setIsGuestIssueOpen(false)}
        />
      )}

      {/* Staff Modals */}
      {checkInModalRes && (
        <CheckInModal
          reservation={checkInModalRes}
          guest={guests.find((g) => g.id === checkInModalRes.guestId)!}
          rooms={rooms}
          allReservations={reservations}
          onConfirmCheckIn={handleConfirmCheckIn}
          onClose={() => setCheckInModalRes(null)}
        />
      )}

      {checkOutModalRes && (
        <CheckOutModal
          reservation={checkOutModalRes}
          guest={guests.find((g) => g.id === checkOutModalRes.guestId)!}
          room={rooms.find((r) => r.id === checkOutModalRes.assignedRoomId)}
          onConfirmCheckOut={handleConfirmCheckOut}
          onClose={() => setCheckOutModalRes(null)}
        />
      )}

      {isWalkInModalOpen && (
        <WalkInModal
          rooms={rooms}
          onConfirmWalkIn={handleConfirmWalkIn}
          onClose={() => setIsWalkInModalOpen(false)}
        />
      )}

      {keyModalRes && (
        <KeycardEncoderModal
          reservation={keyModalRes}
          guest={guests.find((g) => g.id === keyModalRes.guestId)!}
          room={rooms.find((r) => r.id === keyModalRes.assignedRoomId)}
          onClose={() => setKeyModalRes(null)}
          onUpdateKeys={handleUpdateKeys}
        />
      )}

      {folioModalRes && (
        <FolioReceiptModal
          reservation={folioModalRes}
          guest={guests.find((g) => g.id === folioModalRes.guestId)!}
          room={rooms.find((r) => r.id === folioModalRes.assignedRoomId)}
          onClose={() => setFolioModalRes(null)}
        />
      )}
    </>
  );
}
