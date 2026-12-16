import React, { useState } from 'react';
import { Room, RoomType } from '../types/hotel';
import {
  HOTEL_FAQS,
  HOTEL_POLICIES,
  HOTEL_PROFILE,
  ROOM_CATEGORIES,
  RoomCategoryMeta,
} from '../data/hotelProfile';
import { PROPERTY_IMAGES, ROOM_IMAGES } from '../data/roomImages';
import { TODAY_ISO } from '../data/mockHotelData';
import {
  Phone,
  MapPin,
  Calendar,
  ArrowRight,
  Wrench,
  KeyRound,
  Utensils,
  Compass,
  Maximize2,
  X,
  ChevronDown,
  ClipboardList,
} from 'lucide-react';

interface PublicWebsiteProps {
  rooms: Room[];
  onOpenBooking: (opts?: {
    roomType?: RoomType;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  }) => void;
  onOpenManageBooking: (confirmationCode?: string) => void;
  onOpenGuestIssue: () => void;
  onSwitchToStaffPortal: () => void;
}

type CatalogFilter = 'all' | 'clawfoot' | 'ground_floor' | 'suites_porch';

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  rooms,
  onOpenBooking,
  onOpenManageBooking,
  onOpenGuestIssue,
  onSwitchToStaffPortal,
}) => {
  const [quickCheckIn, setQuickCheckIn] = useState(TODAY_ISO);
  const [quickCheckOut, setQuickCheckOut] = useState('2026-12-17');
  const [quickGuests, setQuickGuests] = useState(2);

  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');
  const [inspectedCategory, setInspectedCategory] = useState<RoomCategoryMeta | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markImageFailed = (key: string) =>
    setFailedImages((prev) => ({ ...prev, [key]: true }));

  const totalAvailableRooms = rooms.filter((r) => r.status === 'available').length;
  const availableRoomsByType = (type: RoomType) =>
    rooms.filter((r) => r.type === type && r.status === 'available');

  const filteredCategories = ROOM_CATEGORIES.filter((cat) => {
    if (catalogFilter === 'all') return true;
    if (catalogFilter === 'clawfoot') {
      return cat.type === 'clawfoot_heritage' || cat.type === 'engineers_suite';
    }
    if (catalogFilter === 'ground_floor') {
      return (
        cat.type === 'porch_garden' ||
        cat.type === 'accessible_lawn' ||
        cat.type === 'classic_double_twin'
      );
    }
    if (catalogFilter === 'suites_porch') {
      return cat.type === 'engineers_suite' || cat.type === 'porch_garden';
    }
    return true;
  });

  // Put Chief Engineer's Corner Suite as the marquee featured card when showing "All"
  const orderedCategories =
    catalogFilter === 'all'
      ? [
          ...filteredCategories.filter((c) => c.type === 'engineers_suite'),
          ...filteredCategories.filter((c) => c.type !== 'engineers_suite'),
        ]
      : filteredCategories;

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1F1D1A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F7F4EE]/95 backdrop-blur-md border-b border-[#DDD6C8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="font-serif text-xl font-semibold tracking-tight text-[#1B362D] whitespace-nowrap shrink-0"
          >
            {HOTEL_PROFILE.name}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#575148]">
            <a
              href="#accommodations"
              className="hover:text-[#1B362D] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Rooms Catalog
            </a>
            <a
              href="#heritage"
              className="hover:text-[#1B362D] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Heritage
            </a>
            <a
              href="#dining"
              className="hover:text-[#1B362D] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Dining
            </a>
            <a
              href="#policies-faq"
              className="hover:text-[#1B362D] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Policies &amp; FAQ
            </a>
            <button
              type="button"
              onClick={() => onOpenManageBooking()}
              className="hover:text-[#1B362D] hover:underline underline-offset-4 transition-colors whitespace-nowrap text-[#1B362D] font-semibold"
            >
              Manage Booking
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={onSwitchToStaffPortal}
              className="px-3.5 py-2 text-xs font-medium text-[#1B362D] border border-[#CFC6B4] rounded-lg hover:bg-[#EFEAE0] transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#9A6B3F]" />
              <span>Staff Portal</span>
            </button>
            <button
              onClick={() =>
                onOpenBooking({
                  checkIn: quickCheckIn,
                  checkOut: quickCheckOut,
                  guests: quickGuests,
                })
              }
              className="px-4 py-2 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] hover:bg-[#142821] rounded-lg transition-colors whitespace-nowrap"
            >
              Reserve a Room
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative">
        <div className="relative h-[560px] sm:h-[620px] w-full overflow-hidden bg-[#1B362D]">
          {!failedImages.exterior ? (
            <img
              src={PROPERTY_IMAGES.exterior.src}
              alt={PROPERTY_IMAGES.exterior.alt}
              referrerPolicy="no-referrer"
              onError={() => markImageFailed('exterior')}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1B362D] via-[#26463B] to-[#6B4A2D] flex items-center justify-center">
              <span className="font-serif text-3xl text-[#F7F4EE]/80">
                Fort Peck Hotel · Est. 1934
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#121C18]/90 via-[#121C18]/45 to-[#121C18]/20" />

          <div className="absolute inset-0 flex flex-col justify-end">
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#E8DFCE] mb-3 font-medium">
                <span>Fort Peck, Montana</span>
                <span aria-hidden="true">·</span>
                <span>Built 1934</span>
                <span aria-hidden="true">·</span>
                <span>National Register of Historic Places</span>
              </div>

              <h1
                className="font-serif font-semibold text-[#F7F4EE] tracking-tight max-w-3xl text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)' }}
              >
                Step into 1934 hospitality on the edge of Montana’s big sky.
              </h1>

              <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#EAE3D5] leading-relaxed">
                A two-story Swiss Chalet timber lodge built for the engineers of Fort Peck Dam—where
                rocking chairs line the front porch, mule deer graze the lawn at dusk, and online
                direct reservations now meet timeless Montana quiet.
              </p>

              {/* Inline Direct Availability Bar */}
              <div className="mt-7 bg-[#F7F4EE] border border-[#DDD6C8] rounded-xl p-3 sm:p-4 max-w-4xl shadow-xl">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-[#575148] mb-1">
                      Arrival Date
                    </label>
                    <input
                      type="date"
                      value={quickCheckIn}
                      onChange={(e) => setQuickCheckIn(e.target.value)}
                      className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-[#575148] mb-1">
                      Departure Date
                    </label>
                    <input
                      type="date"
                      value={quickCheckOut}
                      onChange={(e) => setQuickCheckOut(e.target.value)}
                      className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#575148] mb-1">
                      Guests
                    </label>
                    <select
                      value={quickGuests}
                      onChange={(e) => setQuickGuests(Number(e.target.value))}
                      className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-xs text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                    >
                      <option value={1}>1 Guest</option>
                      <option value={2}>2 Guests</option>
                      <option value={3}>3 Guests</option>
                      <option value={4}>4 Guests</option>
                    </select>
                  </div>
                  <div className="sm:col-span-4 flex flex-col gap-1">
                    <span className="text-[11px] text-[#575148] font-mono tabular-nums">
                      {totalAvailableRooms} of {rooms.length} heritage rooms ready today
                    </span>
                    <button
                      onClick={() =>
                        onOpenBooking({
                          checkIn: quickCheckIn,
                          checkOut: quickCheckOut,
                          guests: quickGuests,
                        })
                      }
                      className="w-full py-2.5 px-4 bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Check Availability &amp; Reserve</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISUAL ROOMS CATALOG */}
      <section id="accommodations" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
        {/* Section Header + Interactive Catalog Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#9A6B3F]">
              01. Guestroom Catalog · Two Floors, 24 Restored Timber Rooms
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-semibold text-[#1B362D] tracking-tight text-balance">
              Explore our 1934 Swiss Chalet accommodations.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#4A453D] leading-relaxed">
              Every room preserves honey-pine floors, quiet timber walls, and natural prairie light—with
              real-time room availability synced directly from our front desk.
            </p>
          </div>

          {/* Functional Segmented Filter Bar */}
          <div className="flex items-center gap-1 p-1 bg-[#EFEAE0] border border-[#DDD6C8] rounded-lg self-start lg:self-auto overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'All Rooms (5)' },
                { id: 'clawfoot', label: 'Clawfoot Tubs' },
                { id: 'ground_floor', label: 'Floor 1 · Step-Free' },
                { id: 'suites_porch', label: 'Suites & Porch' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCatalogFilter(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  catalogFilter === tab.id
                    ? 'bg-[#1B362D] text-[#F7F4EE]'
                    : 'text-[#575148] hover:text-[#1B362D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Asymmetric Editorial Room Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {orderedCategories.map((cat, index) => {
            const imgAsset = ROOM_IMAGES[cat.type];
            const liveAvailRooms = availableRoomsByType(cat.type);
            const liveAvailCount = liveAvailRooms.length;
            const isFeatured = catalogFilter === 'all' && index === 0;

            return (
              <article
                key={cat.type}
                className={`bg-[#FBF9F5] border border-[#DDD6C8] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#9A6B3F]/70 ${
                  isFeatured ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
                }`}
              >
                {/* 4:3 Editorial Photograph with Smooth Hover Scale & Lightbox Trigger */}
                <div
                  className={`relative overflow-hidden bg-[#EFEAE0] group cursor-pointer ${
                    isFeatured ? 'lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[380px]' : 'aspect-[4/3]'
                  }`}
                  onClick={() => setInspectedCategory(cat)}
                >
                  {!failedImages[cat.type] ? (
                    <img
                      src={imgAsset.src}
                      alt={imgAsset.alt}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(cat.type)}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#EFEAE0] text-[#575148] font-serif text-lg">
                      {cat.name}
                    </div>
                  )}

                  {/* Subtle bottom scrim solely for quick-inspect icon affordance */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-end p-4">
                    <span className="px-3 py-1.5 rounded-lg bg-[#111815]/85 text-[#F7F4EE] text-xs font-medium flex items-center gap-1.5 backdrop-blur-sm">
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Inspect Photograph</span>
                    </span>
                  </div>
                </div>

                {/* Clean Catalog Details (Zero-pill metadata discipline) */}
                <div
                  className={`p-6 flex flex-col justify-between gap-5 ${
                    isFeatured ? 'lg:col-span-5 lg:p-8' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs text-[#6B5D4F]">
                      <span>
                        {cat.floorLabel} · {imgAsset.sqFt}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          liveAvailCount > 0 ? 'text-[#1B362D]' : 'text-[#9A6B3F]'
                        }`}
                      >
                        {liveAvailCount > 0
                          ? `${liveAvailCount} available today`
                          : 'Upcoming dates'}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-4">
                      <h3
                        className={`font-serif font-semibold text-[#1B362D] ${
                          isFeatured ? 'text-2xl sm:text-3xl' : 'text-xl'
                        }`}
                      >
                        {cat.name}
                      </h3>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-xl font-semibold text-[#1F1D1A] tabular-nums">
                          ${cat.rateFrom}
                        </span>
                        <span className="text-xs text-[#6B5D4F] ml-0.5">/ night</span>
                      </div>
                    </div>

                    <p className="text-sm text-[#4A453D] leading-relaxed">{cat.tagline}</p>

                    <div className="pt-2 border-t border-[#E6DFD1] space-y-1.5 text-xs text-[#575148]">
                      <div>
                        <span className="text-[#7B6E60]">Bedding &amp; Bath: </span>
                        <span className="text-[#1F1D1A] font-medium">
                          {cat.bedding} · {cat.bath}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#7B6E60]">Highlights: </span>
                        <span>{cat.highlights.join(' · ')}</span>
                      </div>
                      {liveAvailRooms.length > 0 && (
                        <div>
                          <span className="text-[#7B6E60]">Ready Rooms: </span>
                          <span className="font-mono text-[#1B362D] font-medium tabular-nums">
                            {liveAvailRooms.map((r) => `#${r.number}`).join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E6DFD1]">
                    <button
                      onClick={() => setInspectedCategory(cat)}
                      className="text-xs font-medium text-[#575148] hover:text-[#1B362D] hover:underline underline-offset-4 transition-colors"
                    >
                      Room Details &amp; Photo
                    </button>

                    <button
                      onClick={() =>
                        onOpenBooking({
                          roomType: cat.type,
                          checkIn: quickCheckIn,
                          checkOut: quickCheckOut,
                          guests: quickGuests,
                        })
                      }
                      className="px-4 py-2 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] hover:bg-[#142821] rounded-lg transition-colors whitespace-nowrap"
                    >
                      Reserve This Room
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Unplugged Charm Callout */}
        <div className="border-t border-[#DDD6C8] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#575148]">
          <p className="max-w-3xl leading-relaxed">
            <strong className="text-[#1B362D] font-semibold">Unplugged by design: </strong>
            {HOTEL_PROFILE.unpluggedNote}
          </p>
          <span className="font-mono text-[#1B362D] font-medium whitespace-nowrap">
            Direct Desk: {HOTEL_PROFILE.contact.directPhone}
          </span>
        </div>
      </section>

      {/* 1934 Heritage Story & Quantitative Grounding */}
      <section id="heritage" className="bg-[#EFEAE0] border-y border-[#DDD6C8] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#9A6B3F]">
                02. New Deal Craftsmanship on the National Register
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-semibold text-[#1B362D] tracking-tight text-balance">
                Built in 1934 for the builders of Fort Peck Dam.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-sm sm:text-base text-[#3D3831] leading-relaxed">
              <p>
                Authorized under President Franklin D. Roosevelt’s New Deal in October 1933, the
                Fort Peck Dam drew over 10,500 engineers, administrators, and workers to northeast
                Montana. Designed by architects <strong>{HOTEL_PROFILE.architects}</strong> as the{' '}
                <em>Employee’s Hotel and Garage</em>, our 1934 Swiss Chalet landmark welcomed
                visiting officials and dignitaries with rough-sawn timber siding, exposed cedar
                beams, and broad wooden hallways.
              </p>
              <p>
                For decades, the Fort Peck Hotel operated solely by landline phone and paper ledger.
                Today, while our wooden floors, rocking-chair front porch, and quiet unplugged rooms
                remain faithfully preserved, guests can finally check real-time room readiness and
                reserve directly online.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#D4CCB8]">
                <div>
                  <span className="font-mono text-2xl font-semibold text-[#1B362D] tabular-nums block">
                    1934
                  </span>
                  <span className="text-xs text-[#6B5D4F]">Year Constructed</span>
                </div>
                <div>
                  <span className="font-mono text-2xl font-semibold text-[#1B362D] tabular-nums block">
                    2 Floors
                  </span>
                  <span className="text-xs text-[#6B5D4F]">24 Swiss Chalet Rooms</span>
                </div>
                <div>
                  <span className="font-mono text-2xl font-semibold text-[#1B362D] tabular-nums block">
                    1,520 mi
                  </span>
                  <span className="text-xs text-[#6B5D4F]">Fort Peck Lake Shoreline</span>
                </div>
                <div>
                  <span className="font-mono text-2xl font-semibold text-[#1B362D] tabular-nums block">
                    1.1M ac
                  </span>
                  <span className="text-xs text-[#6B5D4F]">CMR Wildlife Refuge</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seasonal Dining Room & Rustic Timber Lounge */}
      <section id="dining" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="overflow-hidden rounded-xl border border-[#DDD6C8] bg-[#EFEAE0]">
              {!failedImages.dining ? (
                <img
                  src={PROPERTY_IMAGES.diningLounge.src}
                  alt={PROPERTY_IMAGES.diningLounge.alt}
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed('dining')}
                  className="w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div className="w-full aspect-[4/3] flex items-center justify-center text-[#575148] font-serif">
                  Fort Peck Dining Room &amp; Timber Lounge
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
            <p className="text-xs font-medium text-[#9A6B3F] flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5" />
              <span>03. Gathering Table &amp; Fireside Lounge</span>
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#1B362D] tracking-tight text-balance">
              {HOTEL_PROFILE.dining.name} &amp; Timber Lounge
            </h2>
            <p className="text-sm sm:text-base text-[#4A453D] leading-relaxed">
              Beneath exposed Douglas fir beams and wrought-iron wagon-wheel chandeliers, our
              seasonal dining room is a cherished northeast Montana tradition—serving hearty morning
              breakfasts before a day on the water and candlelit evening dinners after curtain call
              at the Fort Peck Summer Theatre.
            </p>

            <div className="divide-y divide-[#DDD6C8] border-y border-[#DDD6C8] text-sm">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-medium text-[#1B362D]">Dining Room Season</span>
                <span className="text-[#575148] text-right">
                  {HOTEL_PROFILE.dining.season} ({HOTEL_PROFILE.dining.service})
                </span>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-medium text-[#1B362D]">{HOTEL_PROFILE.dining.loungeName}</span>
                <span className="text-[#575148] text-right">
                  Fully stocked rustic wood-paneled lounge &amp; stone hearth
                </span>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-medium text-[#1B362D]">Lobby Connectivity</span>
                <span className="text-[#575148] text-right">
                  Complimentary Wi-Fi &amp; DirecTV available in the main cedar lobby
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Nearby Fort Peck & Missouri River Country Landmarks */}
      <section id="local-area" className="bg-[#1B362D] text-[#F7F4EE] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#D4A15E] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>04. Missouri River Country &amp; Beyond the Front Lawn</span>
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-semibold tracking-tight text-balance">
              Minutes from Fort Peck Lake, live summer theatre, and Peck’s Rex.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HOTEL_PROFILE.nearbyLandmarks.map((place, idx) => (
              <div
                key={place.name}
                className="border border-[#2E4F43] bg-[#162D25] rounded-xl p-6 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3 text-xs text-[#C9C1B0]">
                  <span className="font-mono tabular-nums text-[#D4A15E]">
                    0{idx + 1}. {place.established}
                  </span>
                  <span className="font-mono tabular-nums">{place.distance}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#F7F4EE]">{place.name}</h3>
                <p className="text-sm text-[#D6CFC0] leading-relaxed">{place.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stay Policies & Frequently Asked Questions */}
      <section
        id="policies-faq"
        className="bg-[#EFEAE0] border-b border-[#DDD6C8] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#9A6B3F]">
                05. Good to Know Before You Arrive
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-semibold text-[#1B362D] tracking-tight text-balance">
                Stay Policies &amp; Frequently Asked Questions
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenManageBooking()}
              className="px-4 py-2.5 text-xs font-semibold text-[#1B362D] bg-[#F7F4EE] border border-[#CFC6B4] hover:border-[#1B362D] rounded-lg transition-colors inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#9A6B3F]" />
              <span>Manage an Existing Booking</span>
            </button>
          </div>

          {/* Policies Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {HOTEL_POLICIES.map((policy) => (
              <div
                key={policy.title}
                className="bg-[#FBF9F5] border border-[#DDD6C8] rounded-xl p-5 space-y-2"
              >
                <h3 className="font-serif text-lg font-semibold text-[#1B362D]">{policy.title}</h3>
                <p className="text-xs font-semibold text-[#9A6B3F]">{policy.summary}</p>
                <p className="text-xs text-[#4A453D] leading-relaxed">{policy.details}</p>
              </div>
            ))}
          </div>

          {/* FAQ Accordion */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4 border-t border-[#D8D0C0]">
            <div className="lg:col-span-4 space-y-2">
              <h3 className="font-serif text-2xl font-semibold text-[#1B362D]">
                Common Guest Questions
              </h3>
              <p className="text-sm text-[#4A453D] leading-relaxed">
                Straightforward answers about our unplugged 1934 rooms, clawfoot tubs, seasonal
                dining, and Fort Peck Lake boat parking.
              </p>
            </div>

            <div className="lg:col-span-8 bg-[#FBF9F5] border border-[#DDD6C8] rounded-xl divide-y divide-[#E5DEC9] overflow-hidden">
              {HOTEL_FAQS.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F3EFE6] transition-colors"
                    >
                      <span className="font-medium text-sm text-[#1B362D]">{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#9A6B3F] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-[#4A453D] leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Visit, Direct Phone Contact & In-Stay Guest Care */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium text-[#9A6B3F]">06. Visit &amp; Guest Services</p>
            <h2 className="text-3xl font-serif font-semibold text-[#1B362D] tracking-tight text-balance">
              Find us ten minutes south of U.S. Highway 2.
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 text-sm">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-[#1B362D]">
                  <MapPin className="w-4 h-4 text-[#9A6B3F]" />
                  <span>Street Address</span>
                </div>
                <p className="text-[#4A453D]">
                  {HOTEL_PROFILE.address.street}
                  <br />
                  {HOTEL_PROFILE.address.city}, {HOTEL_PROFILE.address.state}{' '}
                  {HOTEL_PROFILE.address.zip}
                </p>
                <p className="text-xs text-[#6B5D4F]">{HOTEL_PROFILE.address.directions}</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-[#1B362D]">
                  <Phone className="w-4 h-4 text-[#9A6B3F]" />
                  <span>Front Desk Telephone</span>
                </div>
                <p className="font-mono text-[#1F1D1A] font-medium tabular-nums">
                  Local: {HOTEL_PROFILE.contact.directPhone}
                  <br />
                  Toll-Free: {HOTEL_PROFILE.contact.tollFreePhone}
                </p>
                <p className="text-xs text-[#6B5D4F]">
                  Check-in {HOTEL_PROFILE.contact.checkInTime} · Check-out{' '}
                  {HOTEL_PROFILE.contact.checkOutTime}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#EFEAE0] border border-[#DDD6C8] rounded-xl p-6 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#1B362D]">
              Already staying with us?
            </h3>
            <p className="text-sm text-[#4A453D] leading-relaxed">
              Need assistance with a historic clawfoot tub, steam radiator, brass room key, or
              porch window? Submit a maintenance request directly to our on-site engineering team.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenManageBooking()}
                className="px-4 py-2.5 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] hover:bg-[#142821] rounded-lg transition-colors flex items-center gap-2"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Manage Booking</span>
              </button>
              <button
                type="button"
                onClick={onOpenGuestIssue}
                className="px-4 py-2.5 text-xs font-semibold text-[#1B362D] bg-[#F7F4EE] border border-[#CFC6B4] hover:border-[#1B362D] rounded-lg transition-colors flex items-center gap-2"
              >
                <Wrench className="w-3.5 h-3.5 text-[#9A6B3F]" />
                <span>Report a Room Issue</span>
              </button>
              <button
                type="button"
                onClick={onSwitchToStaffPortal}
                className="px-2 py-2 text-xs font-semibold text-[#1B362D] hover:underline underline-offset-4 flex items-center gap-1"
              >
                <span>Staff Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#DDD6C8] bg-[#EFEAE0] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#575148]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-serif font-semibold text-[#1B362D] text-sm">
              {HOTEL_PROFILE.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {HOTEL_PROFILE.address.street}, {HOTEL_PROFILE.address.city},{' '}
              {HOTEL_PROFILE.address.state} {HOTEL_PROFILE.address.zip}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{HOTEL_PROFILE.contact.directPhone}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="hover:text-[#1B362D] transition-colors"
            >
              Direct Reservations
            </button>
            <button
              type="button"
              onClick={() => onOpenManageBooking()}
              className="hover:text-[#1B362D] transition-colors"
            >
              Manage Booking
            </button>
            <a href="#policies-faq" className="hover:text-[#1B362D] transition-colors">
              Policies &amp; FAQ
            </a>
            <button
              type="button"
              onClick={onOpenGuestIssue}
              className="hover:text-[#1B362D] transition-colors"
            >
              Guest Maintenance
            </button>
            <button
              type="button"
              onClick={onSwitchToStaffPortal}
              className="font-medium text-[#1B362D] hover:underline underline-offset-4"
            >
              Staff Reception Portal
            </button>
          </div>
        </div>
      </footer>

      {/* ROOM PHOTOGRAPH & DETAILS LIGHTBOX MODAL */}
      {inspectedCategory && (
        <div
          className="fixed inset-0 bg-[#121916]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={inspectedCategory.name}
          onClick={() => setInspectedCategory(null)}
        >
          <div
            className="bg-[#F7F4EE] border border-[#DDD6C8] rounded-xl max-w-4xl w-full overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lg:col-span-7 bg-[#EFEAE0] aspect-[4/3] lg:aspect-auto">
              <img
                src={ROOM_IMAGES[inspectedCategory.type].src}
                alt={ROOM_IMAGES[inspectedCategory.type].alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#9A6B3F] font-medium">
                      {inspectedCategory.floorLabel} · {ROOM_IMAGES[inspectedCategory.type].sqFt}
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-[#1B362D] mt-0.5">
                      {inspectedCategory.name}
                    </h3>
                  </div>
                  <button
                    onClick={() => setInspectedCategory(null)}
                    aria-label="Close room preview"
                    className="p-1.5 text-[#575148] hover:text-[#1B362D]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm text-[#4A453D] leading-relaxed">
                  {inspectedCategory.tagline}
                </p>

                <p className="text-xs text-[#6B5D4F] italic">
                  {ROOM_IMAGES[inspectedCategory.type].caption}
                </p>

                <div className="divide-y divide-[#DDD6C8] border-y border-[#DDD6C8] text-xs">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#6B5D4F]">Nightly Rate</span>
                    <span className="font-mono font-semibold text-[#1B362D] tabular-nums">
                      ${inspectedCategory.rateFrom} / night
                    </span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#6B5D4F]">Bedding</span>
                    <span className="font-medium text-[#1F1D1A]">{inspectedCategory.bedding}</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#6B5D4F]">Bath Style</span>
                    <span className="font-medium text-[#1F1D1A]">{inspectedCategory.bath}</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#6B5D4F]">Occupancy</span>
                    <span className="font-medium text-[#1F1D1A]">
                      Up to {inspectedCategory.maxGuests} guests
                    </span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#6B5D4F]">Ready Rooms Today</span>
                    <span className="font-mono font-semibold text-[#1B362D] tabular-nums">
                      {availableRoomsByType(inspectedCategory.type).length > 0
                        ? availableRoomsByType(inspectedCategory.type)
                            .map((r) => `#${r.number}`)
                            .join(', ')
                        : 'Reserve upcoming'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  const chosen = inspectedCategory.type;
                  setInspectedCategory(null);
                  onOpenBooking({
                    roomType: chosen,
                    checkIn: quickCheckIn,
                    checkOut: quickCheckOut,
                    guests: quickGuests,
                  });
                }}
                className="w-full py-2.5 px-4 bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] text-xs font-semibold rounded-lg transition-colors"
              >
                Reserve {inspectedCategory.name}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
