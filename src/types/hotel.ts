export type RoomType =
  | 'classic_double_twin'
  | 'clawfoot_heritage'
  | 'porch_garden'
  | 'engineers_suite'
  | 'accessible_lawn';

export type RoomStatus =
  | 'available'
  | 'needs_cleaning'
  | 'cleaning_in_progress'
  | 'occupied'
  | 'maintenance';

export type HousekeepingStatus = 'clean' | 'dirty' | 'in_progress' | 'inspected';

export type RoomFeature =
  | 'ground_floor'
  | 'upper_dormer'
  | 'quiet_end_hall'
  | 'lake_vista'
  | 'lawn_wildlife_view'
  | 'refuge_pine_view'
  | 'porch_access'
  | 'clawfoot_tub'
  | 'walk_in_shower'
  | 'connecting_room'
  | 'hypoallergenic'
  | 'ada_compliant'
  | 'near_staircase'
  | 'away_from_staircase';

export interface Room {
  id: string;
  number: string;
  floor: 1 | 2;
  wing: 'East · Lake & Lawn' | 'West · Refuge & Pine';
  type: RoomType;
  typeName: string;
  baseRate: number;
  capacity: number;
  bedType: string;
  bathStyle: 'Clawfoot Tub' | 'Walk-In Shower' | 'Clawfoot Tub & Shower';
  features: RoomFeature[];
  status: RoomStatus;
  housekeepingStatus: HousekeepingStatus;
  currentGuestId?: string;
  assignedReservationId?: string;
  maintenanceNote?: string;
  activeMaintenanceTicketId?: string;
  lastCleanedTime?: string;
  lastInspectedBy?: string;
}

export type VIPTier = 'first_visit' | 'returning' | 'heritage_club' | 'patron';

export interface GuestPreferences {
  floorPreference: 'ground' | 'upper' | 'any';
  quietRequired: boolean;
  viewPreference: 'lake' | 'lawn_wildlife' | 'refuge_pine' | 'any';
  bathPreference: 'clawfoot_tub' | 'walk_in_shower' | 'any';
  porchAccessWanted: boolean;
  hypoallergenic: boolean;
  connectingRoomNeeded: boolean;
  earlyCheckInRequested: boolean;
  lateCheckOutRequested: boolean;
}

export interface Guest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  vipTier: VIPTier;
  stayCount: number;
  hometown: string;
  idNumber: string;
  preferences: GuestPreferences;
  specialRequests?: string;
  paymentMethod: {
    brand: 'Visa' | 'Mastercard' | 'Amex';
    last4: string;
    expiry: string;
  };
  notes?: string;
}

export type ReservationStatus =
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled';

export interface FolioItem {
  id: string;
  description: string;
  category: 'room' | 'dining_room' | 'lounge' | 'marina_theatre' | 'tax' | 'service';
  amount: number;
  date: string;
}

export interface Folio {
  roomCharges: number;
  taxes: number;
  incidentals: FolioItem[];
  paymentsMade: number;
}

export interface Reservation {
  id: string;
  confirmationCode: string;
  guestId: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  nights: number;
  guestsCount: number;
  requestedRoomType: RoomType;
  bookedRate: number;
  status: ReservationStatus;
  source: 'direct_website' | 'telephone' | 'walk_in';
  assignedRoomId?: string;
  actualCheckInTime?: string;
  actualCheckOutTime?: string;
  brassKeyTag?: string;
  keysIssued: number;
  lodgeEntryCode?: string;
  folio: Folio;
  autoAssigned?: boolean;
  paymentStatus?: 'paid_online' | 'pay_at_desk' | 'refunded';
  paymentReceiptId?: string;
}

export interface MockEmailRecord {
  id: string;
  to: string;
  from: string;
  subject: string;
  sentAt: string;
  kind: 'booking_confirmed' | 'booking_modified' | 'payment_receipt' | 'booking_cancelled';
  confirmationCode: string;
  guestName: string;
  roomType: RoomType;
  roomName: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  guestsCount: number;
  totalAmount: number;
  amountPaid: number;
  paymentReceiptId?: string;
  cardSummary?: string;
  note?: string;
}

export type MaintenancePriority = 'low' | 'medium' | 'high' | 'critical';
export type MaintenanceStatus = 'open' | 'in_progress' | 'resolved';
export type MaintenanceCategory =
  | 'hvac_radiator'
  | 'plumbing_tub'
  | 'electrical_lighting'
  | 'lock_brass_key'
  | 'woodwork_porch'
  | 'housekeeping_spill'
  | 'other';

export interface MaintenanceStaff {
  id: string;
  name: string;
  role: string;
  shift: 'Morning' | 'Evening' | 'On-Call';
  specialty: string;
}

export interface MaintenanceRequest {
  id: string;
  ticketNumber: string; // e.g. "FPH-1042"
  title: string;
  description: string;
  locationType: 'room' | 'area';
  roomId?: string;
  roomNumber?: string;
  areaName?: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  submittedBy: string;
  submittedByRole: 'staff' | 'guest';
  guestId?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolutionNotes?: string;
  blocksRoomOccupancy: boolean;
}

export interface MatchFactor {
  label: string;
  delta: number;
  satisfied: boolean;
  explanation: string;
}

export interface AssignmentRecommendation {
  reservationId: string;
  guestId: string;
  roomId: string;
  matchScore: number;
  factors: MatchFactor[];
  isUpgrade: boolean;
  upgradeReason?: string;
  overallReason: string;
  warnings?: string[];
}

export interface BatchOptimizationResult {
  assignments: Array<{
    reservationId: string;
    guestName: string;
    roomNumber: string;
    roomType: string;
    matchScore: number;
    isUpgrade: boolean;
    reason: string;
  }>;
  totalEvaluated: number;
  successCount: number;
  averageScore: number;
  upgradesGranted: number;
  executionTimestamp: string;
}

export interface OptimizationOptions {
  onlyAvailableRooms: boolean;
  allowReturningUpgrades: boolean;
  clusterHousekeeping: boolean;
  respectQuietHall: boolean;
}
