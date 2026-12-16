import { RoomType } from '../types/hotel';

export const HOTEL_PROFILE = {
  name: 'Fort Peck Hotel',
  shortMark: 'FPH',
  foundedYear: 1934,
  historicDesignation: 'National Register of Historic Places',
  originalName: "Employee's Hotel & Garage (Fort Peck Dam Project)",
  architects: 'Johnson, Drake & Piper',
  architecturalStyle: '2-Story Swiss Chalet Timber Lodge',
  address: {
    street: '175 S. Missouri Street',
    city: 'Fort Peck',
    state: 'MT',
    zip: '59223',
    directions: '10 minutes south of U.S. Highway 2 via Montana Route 117',
    region: "Montana's Missouri River Country",
  },
  contact: {
    directPhone: '(406) 526-3266',
    tollFreePhone: '(800) 560-4931',
    frontDeskEmail: 'frontdesk@fortpeckhotel.example',
    checkInTime: '3:00 PM',
    checkOutTime: '11:00 AM',
  },
  lodgingTaxRate: 0.08, // Montana 8% combined lodging facility use & sales tax
  dining: {
    name: 'Fort Peck Dining Room',
    season: 'May through September',
    service: 'Breakfast & Fine Evening Dinner',
    loungeName: 'The Historic Timber Lounge',
    loungeDetails: 'Fully stocked rustic wood-paneled lounge adjacent to the dining room',
  },
  unpluggedNote:
    'In keeping with our 1934 heritage, guestrooms intentionally omit televisions and bedside phones so guests can unwind to prairie quiet. Complimentary Wi-Fi and DirecTV are provided in the main cedar lobby and lounge.',
  publicAreas: [
    'Front Rocking-Chair Porch',
    'Main Cedar Lobby & Hearth',
    'Fort Peck Dining Room',
    'The Historic Timber Lounge',
    'Floor 1 Timber Hallway',
    'Floor 2 Dormer Hallway',
    'Historic Hotel Garage & Courtyard',
    'Steam Radiator Boiler Room',
    'Front Lawn & Wildlife Grounds',
  ],
  nearbyLandmarks: [
    {
      name: 'Fort Peck Summer Theatre',
      distance: '0.3 miles · 2 min walk',
      established: 'Built 1934',
      summary:
        'Restored New Deal Swiss-chalet theatre hosting three live summer musical and stage productions from Memorial Day through Labor Day.',
    },
    {
      name: 'Fort Peck Lake & Marina',
      distance: '1.8 miles · 4 min drive',
      established: '1,520 miles of shoreline',
      summary:
        'Renowned across the Mountain West for trophy walleye, northern pike, and chinook salmon fishing, plus quiet coves for boating and kayaking.',
    },
    {
      name: 'Fort Peck Interpretive Center & Museum',
      distance: '2.1 miles · 5 min drive',
      established: 'Montana Dinosaur Trail',
      summary:
        'Home to "Peck’s Rex"—one of the most complete Tyrannosaurus rex skeletons ever discovered—alongside Montana’s two largest freshwater aquariums and 1930s Dam exhibits.',
    },
    {
      name: 'Charles M. Russell National Wildlife Refuge',
      distance: 'Surrounding Grounds',
      established: '1.1 Million Acres',
      summary:
        'Badlands coulees, river breaks, and open sagebrush plains right beyond our front lawn, where mule deer regularly graze at dusk and elk bugle each autumn.',
    },
  ],
} as const;

export interface RoomCategoryMeta {
  type: RoomType;
  name: string;
  tagline: string;
  rateFrom: number;
  bedding: string;
  bath: string;
  maxGuests: number;
  floorLabel: string;
  highlights: string[];
}

export const ROOM_CATEGORIES: RoomCategoryMeta[] = [
  {
    type: 'classic_double_twin',
    name: 'Classic 1934 Double & Twin',
    tagline: 'Our signature Fort Peck layout: one double bed, one twin bed, original honey-pine floors, and private walk-in shower.',
    rateFrom: 138,
    bedding: '1 Double + 1 Single Bed',
    bath: 'Private Walk-In Shower',
    maxGuests: 3,
    floorLabel: 'Floors 1 & 2',
    highlights: ['Original 1934 pine woodwork', 'Double + twin versatile bedding', 'Quiet hallway placement'],
  },
  {
    type: 'clawfoot_heritage',
    name: 'Clawfoot Heritage Room',
    tagline: 'Restored upper-chalet retreat featuring an original deep porcelain clawfoot soaking tub and dormer views of the refuge.',
    rateFrom: 162,
    bedding: '1 Queen or Double + Single',
    bath: 'Deep Porcelain Clawfoot Tub',
    maxGuests: 2,
    floorLabel: 'Floor 2 · Dormer Level',
    highlights: ['Authentic 1934 porcelain clawfoot tub', 'Upper timber dormer windows', 'Refuge & Fort Peck Lake vistas'],
  },
  {
    type: 'porch_garden',
    name: 'Rocking-Chair Porch Room',
    tagline: 'Ground-floor guestroom steps from the long covered front porch and lawn where mule deer graze at sunrise.',
    rateFrom: 155,
    bedding: '1 Double + 1 Single Bed',
    bath: 'Walk-In Shower or Tub',
    maxGuests: 3,
    floorLabel: 'Floor 1 · Porch Level',
    highlights: ['Direct covered porch access', 'Front lawn wildlife view', 'Zero stairs required'],
  },
  {
    type: 'engineers_suite',
    name: "Chief Engineer's Corner Suite",
    tagline: 'Originally reserved for visiting U.S. Army Corps of Engineers officials—offering a bright corner sitting parlor and clawfoot bath.',
    rateFrom: 215,
    bedding: '1 King + Parlor Daybed',
    bath: 'Clawfoot Tub & Separate Shower',
    maxGuests: 4,
    floorLabel: 'Floor 2 · Corner Wing',
    highlights: ['Corner double-aspect prairie & lake views', 'Writing desk & reading parlor', 'Clawfoot tub + walk-in shower'],
  },
  {
    type: 'accessible_lawn',
    name: 'Accessible Ground-Floor Room',
    tagline: 'Spacious first-floor accommodation near the main cedar lobby with roll-in shower and easy ramp access to the front porch.',
    rateFrom: 145,
    bedding: '1 Queen Bed',
    bath: 'ADA Roll-In Shower',
    maxGuests: 2,
    floorLabel: 'Floor 1 · Lobby Level',
    highlights: ['Step-free lobby & porch access', 'Wide heritage timber doorway', 'ADA-compliant bath fixtures'],
  },
];

export interface HotelPolicyItem {
  title: string;
  summary: string;
  details: string;
}

export const HOTEL_POLICIES: HotelPolicyItem[] = [
  {
    title: 'Check-In & Check-Out',
    summary: 'Check-in 3:00 PM · Check-out 11:00 AM',
    details:
      'Early arrivals may store luggage in the cedar lobby. Guests arriving after 9:00 PM receive an after-hours front porch entry PIN by email and phone.',
  },
  {
    title: 'Cancellation & Changes',
    summary: 'Free cancellation up to 48 hours prior',
    details:
      'Modify dates or cancel free of charge up to 48 hours before your 3:00 PM check-in time. Cancellations inside 48 hours incur a one-night room charge plus 8% Montana lodging tax.',
  },
  {
    title: 'Deposits & Payment',
    summary: 'Pay online at booking or at the front desk',
    details:
      'Major cards (Visa, Mastercard, Amex) are accepted online or upon arrival. A valid photo ID and card on file are verified at check-in. Montana applies an 8% lodging facility & sales tax.',
  },
  {
    title: 'Pets & Service Animals',
    summary: 'Service animals welcome · Pet-free timber rooms',
    details:
      'To preserve our 1934 honey-pine floors and keep rooms allergen-friendly, household pets are not permitted indoors. ADA-recognized service animals are always welcome at no charge.',
  },
  {
    title: 'Parking & Boat Trailers',
    summary: 'Complimentary on-site gravel lot',
    details:
      'Free parking right beside the hotel with generous pull-through room for pickup trucks, Fort Peck Lake fishing boats, and trailers—just mention your trailer length in your arrival notes.',
  },
  {
    title: 'Quiet Hours & Smoking',
    summary: '100% smoke-free · Quiet hours 10:00 PM – 7:00 AM',
    details:
      'All indoor spaces and covered wooden porches are strictly non-smoking (including vaping). Because 1934 timber hallways carry sound, we ask guests to keep voices low after 10:00 PM.',
  },
];

export interface HotelFaqItem {
  question: string;
  answer: string;
}

export const HOTEL_FAQS: HotelFaqItem[] = [
  {
    question: 'Do the guestrooms have televisions, Wi-Fi, or air conditioning?',
    answer:
      'In keeping with our 1934 heritage, guestrooms intentionally omit televisions and bedside phones so guests can enjoy prairie quiet. Complimentary high-speed Wi-Fi and DirecTV are available in the main cedar lobby and timber lounge. All rooms have modern quiet climate control alongside historic steam radiators for winter.',
  },
  {
    question: 'Which rooms have original clawfoot tubs versus walk-in showers?',
    answer:
      'Our Clawfoot Heritage Rooms and Chief Engineer’s Corner Suites (Floor 2) feature restored deep porcelain clawfoot soaking tubs. Classic 1934 Double & Twin rooms, Accessible Ground-Floor rooms, and select Porch Rooms feature private walk-in showers. You can choose your preferred bath style during booking.',
  },
  {
    question: 'Is there an elevator to the second floor?',
    answer:
      'As a National Register 1934 Swiss Chalet timber lodge, the Fort Peck Hotel does not have an elevator—Floor 2 is reached by a wide original pine staircase. If you prefer step-free access, select our Rocking-Chair Porch Room, Accessible Ground-Floor Room, or choose "Floor 1 (No Stairs)" in your stay preferences.',
  },
  {
    question: 'When are the Fort Peck Dining Room and Timber Lounge open?',
    answer:
      'The Fort Peck Dining Room operates seasonally from May through September for hearty Montana breakfasts and evening dinners (timed well for Fort Peck Summer Theatre curtain calls). During off-season months, the cedar lobby offers complimentary morning coffee and local dining recommendations in Glasgow (20 minutes north).',
  },
  {
    question: 'Can I bring a fishing boat or trailer for Fort Peck Lake?',
    answer:
      'Yes. We welcome anglers heading to Fort Peck Lake & Marina (4 minutes away). Complimentary oversized parking is available adjacent to the historic hotel garage. Note your boat or trailer in your booking so our desk can point out the easiest pull-through spaces and outdoor outlets.',
  },
  {
    question: 'How do I modify dates, pay my balance, or cancel a reservation?',
    answer:
      'Click "Manage Booking" at the top of the page and enter your confirmation code (for example, FPH-3401). You can adjust your dates, guest count, room preferences, settle any balance online, view your confirmation email, or cancel directly without calling the desk.',
  },
];

