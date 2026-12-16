import {
  Guest,
  Reservation,
  Room,
  RoomType,
  AssignmentRecommendation,
  BatchOptimizationResult,
  OptimizationOptions,
  MatchFactor,
  VIPTier,
} from '../types/hotel';

// Hierarchy for complimentary tier upgrades across Fort Peck Hotel's 5 room types
const ROOM_TIER_RANK: Record<RoomType, number> = {
  classic_double_twin: 1,
  accessible_lawn: 1,
  porch_garden: 2,
  clawfoot_heritage: 3,
  engineers_suite: 4,
};

// Max complimentary tier upgrade step by guest return status
const VIP_MAX_UPGRADE_STEPS: Record<VIPTier, number> = {
  first_visit: 0,
  returning: 1,
  heritage_club: 1,
  patron: 2,
};

const VIP_LABELS: Record<VIPTier, string> = {
  first_visit: 'First Visit',
  returning: 'Returning Guest',
  heritage_club: 'Heritage Club',
  patron: 'Fort Peck Patron',
};

/**
 * STRICT RULE: The room assignment engine ONLY considers rooms marked as 'available'.
 */
export function isRoomEligibleForAssignment(
  room: Room,
  checkIn: string,
  checkOut: string,
  allReservations: Reservation[],
  currentReservationId?: string
): { eligible: boolean; reason?: string } {
  if (room.status !== 'available') {
    const statusLabels: Record<Room['status'], string> = {
      available: 'Available',
      needs_cleaning: 'Needs Cleaning',
      cleaning_in_progress: 'Cleaning in Progress',
      occupied: 'Occupied',
      maintenance: 'Maintenance Out-of-Order',
    };

    return {
      eligible: false,
      reason: `Room ${room.number} is "${statusLabels[room.status]}". Only rooms marked "Available" can be assigned.`,
    };
  }

  if (room.activeMaintenanceTicketId) {
    return {
      eligible: false,
      reason: `Room ${room.number} has an active maintenance ticket and cannot be assigned.`,
    };
  }

  const targetStart = new Date(checkIn).getTime();
  const targetEnd = new Date(checkOut).getTime();

  for (const res of allReservations) {
    if (res.id === currentReservationId) continue;
    if (res.status === 'cancelled' || res.status === 'checked_out') continue;

    if (res.assignedRoomId === room.id) {
      const resStart = new Date(res.checkInDate).getTime();
      const resEnd = new Date(res.checkOutDate).getTime();

      if (targetStart < resEnd && targetEnd > resStart) {
        return {
          eligible: false,
          reason: `Already assigned to ${res.confirmationCode} for overlapping dates.`,
        };
      }
    }
  }

  return { eligible: true };
}

/**
 * Evaluates a candidate Fort Peck Hotel room against guest preferences & stay rules.
 */
export function scoreRoomForGuest(
  guest: Guest,
  reservation: Reservation,
  room: Room,
  allRooms: Room[],
  allReservations: Reservation[],
  options: OptimizationOptions = {
    onlyAvailableRooms: true,
    allowReturningUpgrades: true,
    clusterHousekeeping: true,
    respectQuietHall: true,
  }
): AssignmentRecommendation {
  const factors: MatchFactor[] = [];
  const warnings: string[] = [];
  let score = 0;

  // 1. STRICT AVAILABILITY CHECK
  const eligibility = isRoomEligibleForAssignment(
    room,
    reservation.checkInDate,
    reservation.checkOutDate,
    allReservations,
    reservation.id
  );

  if (!eligibility.eligible) {
    return {
      reservationId: reservation.id,
      guestId: guest.id,
      roomId: room.id,
      matchScore: 0,
      factors: [
        {
          label: 'Room Availability',
          delta: 0,
          satisfied: false,
          explanation: eligibility.reason || 'Room not eligible.',
        },
      ],
      isUpgrade: false,
      overallReason: eligibility.reason || 'Room is not marked Available.',
      warnings: [eligibility.reason || 'Room unavailable.'],
    };
  }

  score += 20;
  factors.push({
    label: 'Verified Available',
    delta: 20,
    satisfied: true,
    explanation: 'Clean, inspected, and marked Available for immediate arrival.',
  });

  // 2. Room Category & Returning Guest Upgrade Check
  const requestedRank = ROOM_TIER_RANK[reservation.requestedRoomType] || 1;
  const roomRank = ROOM_TIER_RANK[room.type] || 1;
  let isUpgrade = false;
  let upgradeReason: string | undefined;

  if (room.type === reservation.requestedRoomType) {
    score += 36;
    factors.push({
      label: 'Exact Room Category',
      delta: 36,
      satisfied: true,
      explanation: `Matches booked ${room.typeName}.`,
    });
  } else if (roomRank > requestedRank) {
    const tierStep = roomRank - requestedRank;
    const maxSteps = options.allowReturningUpgrades
      ? VIP_MAX_UPGRADE_STEPS[guest.vipTier] || 0
      : 0;

    if (tierStep <= maxSteps && maxSteps > 0) {
      isUpgrade = true;
      score += 34;
      upgradeReason = `${VIP_LABELS[guest.vipTier]} complimentary upgrade`;
      factors.push({
        label: 'Returning Guest Upgrade',
        delta: 34,
        satisfied: true,
        explanation: `Complimentary upgrade to ${room.typeName} (${VIP_LABELS[guest.vipTier]} perk).`,
      });
    } else {
      score += 6;
      factors.push({
        label: 'Higher Tier (Restricted)',
        delta: 6,
        satisfied: false,
        explanation: `Exceeds complimentary upgrade step for ${VIP_LABELS[guest.vipTier]}.`,
      });
    }
  } else {
    score -= 28;
    factors.push({
      label: 'Category Downgrade',
      delta: -28,
      satisfied: false,
      explanation: `Lower tier than booked category.`,
    });
    warnings.push('Would downgrade guest below booked room category.');
  }

  const pref = guest.preferences;

  // 3. Floor Level Preference (Floor 1 Ground/Porch vs Floor 2 Upper Chalet/Dormer)
  if (pref.floorPreference === 'ground') {
    if (room.floor === 1) {
      score += 12;
      factors.push({
        label: 'Ground Floor (No Stairs)',
        delta: 12,
        satisfied: true,
        explanation: 'Floor 1 provides step-free access to the lobby and porch.',
      });
    } else {
      score -= 8;
      factors.push({
        label: 'Stairs Required',
        delta: -8,
        satisfied: false,
        explanation: 'Floor 2 requires stairs; guest requested ground floor.',
      });
      warnings.push('Guest requested ground floor to avoid stairs.');
    }
  } else if (pref.floorPreference === 'upper') {
    if (room.floor === 2) {
      score += 10;
      factors.push({
        label: 'Upper Chalet Floor',
        delta: 10,
        satisfied: true,
        explanation: 'Floor 2 dormer level matches guest preference.',
      });
    } else {
      score -= 4;
      factors.push({
        label: 'Floor Level',
        delta: -4,
        satisfied: false,
        explanation: 'Ground floor rather than requested upper chalet level.',
      });
    }
  }

  // 4. Bath Preference (Authentic 1934 Clawfoot Tub vs Walk-In Shower)
  if (pref.bathPreference === 'clawfoot_tub') {
    if (room.features.includes('clawfoot_tub')) {
      score += 14;
      factors.push({
        label: 'Original Clawfoot Tub',
        delta: 14,
        satisfied: true,
        explanation: 'Includes restored porcelain clawfoot soaking tub.',
      });
    } else {
      score -= 8;
      factors.push({
        label: 'Bath Style',
        delta: -8,
        satisfied: false,
        explanation: 'Walk-in shower only; guest requested a clawfoot tub.',
      });
    }
  } else if (pref.bathPreference === 'walk_in_shower') {
    if (room.features.includes('walk_in_shower')) {
      score += 10;
      factors.push({
        label: 'Walk-In Shower',
        delta: 10,
        satisfied: true,
        explanation: 'Equipped with step-in shower per preference.',
      });
    } else {
      score -= 5;
      factors.push({
        label: 'Clawfoot Tub Only',
        delta: -5,
        satisfied: false,
        explanation: 'Clawfoot tub may be less convenient than requested shower.',
      });
    }
  }

  // 5. Porch Access
  if (pref.porchAccessWanted) {
    if (room.features.includes('porch_access')) {
      score += 12;
      factors.push({
        label: 'Rocking-Chair Porch Access',
        delta: 12,
        satisfied: true,
        explanation: 'Direct step-out proximity to the historic covered front porch.',
      });
    } else {
      score -= 6;
      factors.push({
        label: 'Porch Proximity',
        delta: -6,
        satisfied: false,
        explanation: 'Does not open directly near the covered porch.',
      });
    }
  }

  // 6. View Preference (Lake Vista / Lawn Wildlife / Refuge Pines)
  if (pref.viewPreference !== 'any') {
    const viewMatched =
      (pref.viewPreference === 'lake' && room.features.includes('lake_vista')) ||
      (pref.viewPreference === 'lawn_wildlife' && room.features.includes('lawn_wildlife_view')) ||
      (pref.viewPreference === 'refuge_pine' && room.features.includes('refuge_pine_view'));

    if (viewMatched) {
      score += 10;
      factors.push({
        label: 'Scenery Match',
        delta: 10,
        satisfied: true,
        explanation: `Faces requested ${pref.viewPreference.replace('_', ' ')} setting.`,
      });
    } else {
      score -= 3;
      factors.push({
        label: 'View Direction',
        delta: -3,
        satisfied: false,
        explanation: `Faces ${room.wing} rather than requested vista.`,
      });
    }
  }

  // 7. Quiet Timber Hallway Placement
  if (options.respectQuietHall && pref.quietRequired) {
    if (room.features.includes('quiet_end_hall') || room.features.includes('away_from_staircase')) {
      score += 10;
      factors.push({
        label: 'Quiet Timber Wing',
        delta: 10,
        satisfied: true,
        explanation: 'Located away from main staircase foot traffic.',
      });
    } else if (room.features.includes('near_staircase')) {
      score -= 8;
      factors.push({
        label: 'Near Staircase',
        delta: -8,
        satisfied: false,
        explanation: 'Close to wooden main stairs; guest asked for quiet room.',
      });
    }
  }

  // 8. Hypoallergenic / Connecting Room
  if (pref.hypoallergenic) {
    if (room.features.includes('hypoallergenic')) {
      score += 8;
      factors.push({
        label: 'Feather-Free Bedding',
        delta: 8,
        satisfied: true,
        explanation: 'Outfitted with hypoallergenic cotton & wool-free linens.',
      });
    } else {
      score -= 6;
      factors.push({
        label: 'Bedding Swap Needed',
        delta: -6,
        satisfied: false,
        explanation: 'Standard down pillows present; housekeeping swap required.',
      });
    }
  }

  if (pref.connectingRoomNeeded && room.features.includes('connecting_room')) {
    score += 8;
    factors.push({
      label: 'Adjoining Door',
      delta: 8,
      satisfied: true,
      explanation: 'Includes interior connecting timber door.',
    });
  }

  // 9. Housekeeping Floor Clustering
  if (options.clusterHousekeeping) {
    const sameFloorDepartures = allReservations.filter(
      (r) =>
        r.checkOutDate === reservation.checkOutDate &&
        r.assignedRoomId &&
        allRooms.find((rm) => rm.id === r.assignedRoomId)?.floor === room.floor
    ).length;

    if (sameFloorDepartures > 0) {
      score += 4;
      factors.push({
        label: 'Housekeeping Synergy',
        delta: 4,
        satisfied: true,
        explanation: `Aligns departure cleaning on Floor ${room.floor}.`,
      });
    }
  }

  const normalizedScore = Math.max(15, Math.min(99, Math.round(score)));
  const satisfiedCount = factors.filter((f) => f.satisfied).length;

  let overallReason = `${satisfiedCount}/${factors.length} stay preferences matched.`;
  if (isUpgrade && upgradeReason) {
    overallReason = `${upgradeReason} to ${room.typeName}. ` + overallReason;
  } else if (normalizedScore >= 90) {
    overallReason = `Ideal heritage match in ${room.wing} (${room.bathStyle}).`;
  }

  return {
    reservationId: reservation.id,
    guestId: guest.id,
    roomId: room.id,
    matchScore: normalizedScore,
    factors,
    isUpgrade,
    upgradeReason,
    overallReason,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * Ranks strictly 'available' rooms for a given reservation.
 */
export function getAvailableRoomRecommendations(
  guest: Guest,
  reservation: Reservation,
  allRooms: Room[],
  allReservations: Reservation[],
  options?: OptimizationOptions
): AssignmentRecommendation[] {
  const availableRooms = allRooms.filter((r) => r.status === 'available');
  const recommendations: AssignmentRecommendation[] = [];

  for (const room of availableRooms) {
    const rec = scoreRoomForGuest(
      guest,
      reservation,
      room,
      allRooms,
      allReservations,
      options
    );
    if (rec.matchScore > 0) {
      recommendations.push(rec);
    }
  }

  recommendations.sort((a, b) => b.matchScore - a.matchScore);
  return recommendations;
}

/**
 * Runs batch automated room assignment across all unassigned arrivals.
 * STRICTLY considers only rooms marked as 'available'.
 */
export function runBatchAutoAssignment(
  unassignedReservations: Reservation[],
  allGuests: Guest[],
  allRooms: Room[],
  allReservations: Reservation[],
  options: OptimizationOptions = {
    onlyAvailableRooms: true,
    allowReturningUpgrades: true,
    clusterHousekeeping: true,
    respectQuietHall: true,
  }
): BatchOptimizationResult {
  const guestsMap = new Map<string, Guest>(allGuests.map((g) => [g.id, g]));
  const simulatedReservations: Reservation[] = JSON.parse(JSON.stringify(allReservations));

  const tierWeights: Record<VIPTier, number> = {
    patron: 40,
    heritage_club: 30,
    returning: 20,
    first_visit: 10,
  };

  const sortedReservations = [...unassignedReservations].sort((a, b) => {
    const guestA = guestsMap.get(a.guestId);
    const guestB = guestsMap.get(b.guestId);
    const weightA = guestA ? tierWeights[guestA.vipTier] || 0 : 0;
    const weightB = guestB ? tierWeights[guestB.vipTier] || 0 : 0;
    if (weightA !== weightB) return weightB - weightA;
    return b.nights - a.nights;
  });

  const assignments: BatchOptimizationResult['assignments'] = [];
  const claimedRoomIds = new Set<string>();
  let totalScore = 0;
  let upgrades = 0;

  // STRICT REQUIREMENT: Only rooms with status === 'available'
  const strictlyAvailableRooms = allRooms.filter((r) => r.status === 'available');

  for (const res of sortedReservations) {
    const guest = guestsMap.get(res.guestId);
    if (!guest) continue;

    const candidateRecs: AssignmentRecommendation[] = [];

    for (const room of strictlyAvailableRooms) {
      if (claimedRoomIds.has(room.id)) continue;

      const rec = scoreRoomForGuest(
        guest,
        res,
        room,
        allRooms,
        simulatedReservations,
        options
      );
      if (rec.matchScore > 0) {
        candidateRecs.push(rec);
      }
    }

    if (candidateRecs.length > 0) {
      candidateRecs.sort((a, b) => b.matchScore - a.matchScore);
      const best = candidateRecs[0];
      const assignedRoom = allRooms.find((r) => r.id === best.roomId)!;

      claimedRoomIds.add(assignedRoom.id);

      const resInSim = simulatedReservations.find((r) => r.id === res.id);
      if (resInSim) {
        resInSim.assignedRoomId = assignedRoom.id;
      }

      assignments.push({
        reservationId: res.id,
        guestName: guest.fullName,
        roomNumber: assignedRoom.number,
        roomType: assignedRoom.typeName,
        matchScore: best.matchScore,
        isUpgrade: best.isUpgrade,
        reason: best.overallReason,
      });

      totalScore += best.matchScore;
      if (best.isUpgrade) upgrades++;
    }
  }

  const successCount = assignments.length;
  const averageScore = successCount > 0 ? Math.round(totalScore / successCount) : 0;

  return {
    assignments,
    totalEvaluated: unassignedReservations.length,
    successCount,
    averageScore,
    upgradesGranted: upgrades,
    executionTimestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}
