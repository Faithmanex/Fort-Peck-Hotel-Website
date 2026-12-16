import { RoomType } from '../types/hotel';
import exteriorImg from '../assets/images/fort_peck_hotel_exterior_1797338502969.jpg';
import diningLoungeImg from '../assets/images/fort_peck_dining_lounge_1797338483718.jpg';
import doubleTwinImg from '../assets/images/fort_peck_double_twin_room_1797342504739.jpg';
import clawfootRoomImg from '../assets/images/fort_peck_clawfoot_room_1797338484578.jpg';
import porchRoomImg from '../assets/images/fort_peck_porch_room_1797342505970.jpg';
import engineersSuiteImg from '../assets/images/fort_peck_engineers_suite_1797342507060.jpg';
import accessibleRoomImg from '../assets/images/fort_peck_accessible_room_1797342505896.jpg';

export interface RoomImageAsset {
  src: string;
  alt: string;
  caption: string;
  sqFt: string;
}

export const PROPERTY_IMAGES = {
  exterior: {
    src: exteriorImg,
    alt: 'The Historic 1934 Fort Peck Hotel Swiss Chalet timber exterior and rocking-chair porch in Fort Peck, Montana',
    caption: '175 S. Missouri Street · Built 1934 in Swiss Chalet timber style',
  },
  diningLounge: {
    src: diningLoungeImg,
    alt: 'Fort Peck Dining Room and Historic Timber Lounge with exposed Douglas fir beams and wagon-wheel chandelier',
    caption: 'Fort Peck Dining Room (open May–September) & Historic Timber Lounge',
  },
} as const;

export const ROOM_IMAGES: Record<RoomType, RoomImageAsset> = {
  classic_double_twin: {
    src: doubleTwinImg,
    alt: 'Classic 1934 Double and Twin room at Fort Peck Hotel with original honey-pine floors and Montana prairie view',
    caption: 'Original 1934 double + single bed configuration with honey-pine floors and brass reading lamps.',
    sqFt: '285 sq ft',
  },
  clawfoot_heritage: {
    src: clawfootRoomImg,
    alt: 'Clawfoot Heritage Room at Fort Peck Hotel with wrought-iron bed and porcelain clawfoot soaking tub',
    caption: 'Upper-chalet dormer guestroom paired with a restored deep porcelain clawfoot soaking tub.',
    sqFt: '320 sq ft',
  },
  porch_garden: {
    src: porchRoomImg,
    alt: 'Rocking-Chair Porch Room at Fort Peck Hotel with wooden French doors opening onto the covered front porch',
    caption: 'Ground-floor guestroom opening onto the long covered cedar porch and wildlife front lawn.',
    sqFt: '310 sq ft',
  },
  engineers_suite: {
    src: engineersSuiteImg,
    alt: 'Chief Engineer Corner Suite at Fort Peck Hotel with drafting desk, Fort Peck Dam spillway blueprint, and lake vista',
    caption: 'Corner parlor suite originally built for Army Corps dam officials, overlooking Fort Peck Lake.',
    sqFt: '490 sq ft',
  },
  accessible_lawn: {
    src: accessibleRoomImg,
    alt: 'Accessible Ground-Floor Room at Fort Peck Hotel with wide timber doorway and step-free queen layout',
    caption: 'Generous step-free Floor 1 layout steps from the cedar lobby with wide doorway and lawn views.',
    sqFt: '340 sq ft',
  },
};
