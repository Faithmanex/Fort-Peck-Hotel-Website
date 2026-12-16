import React from 'react';
import { Room, Reservation, MaintenanceRequest } from '../types/hotel';
import { TODAY_ISO } from '../data/mockHotelData';
import { RotateCcw } from 'lucide-react';

interface StatsBarProps {
  rooms: Room[];
  reservations: Reservation[];
  maintenanceRequests: MaintenanceRequest[];
  onResetDemoData?: () => void;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  rooms,
  reservations,
  maintenanceRequests,
  onResetDemoData,
}) => {
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter((r) => r.status === 'available').length;
  const needsCleaning = rooms.filter(
    (r) => r.status === 'needs_cleaning' || r.status === 'cleaning_in_progress'
  ).length;
  const occupiedRooms = rooms.filter((r) => r.status === 'occupied').length;
  const outOfOrderRooms = rooms.filter((r) => r.status === 'maintenance').length;

  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  const todayArrivals = reservations.filter((r) => r.checkInDate === TODAY_ISO);
  const arrivalsPending = todayArrivals.filter((r) => r.status === 'confirmed').length;

  const activeMaintenance = maintenanceRequests.filter(
    (m) => m.status === 'open' || m.status === 'in_progress'
  ).length;

  return (
    <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 no-print">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E2DDD1] rounded-xl px-4 py-3.5">
          <div className="text-xs font-medium text-[#6B6155]">Occupancy</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-[#1B362D] tabular-nums">
              {occupancyRate}%
            </span>
            <span className="text-xs text-[#7D7366] font-mono tabular-nums">
              {occupiedRooms}/{totalRooms} rooms
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E2DDD1] rounded-xl px-4 py-3.5">
          <div className="text-xs font-medium text-[#6B6155]">Available Rooms</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
              {availableRooms}
            </span>
            <span className="text-xs text-[#7D7366]">Ready to assign</span>
          </div>
        </div>

        <div className="bg-white border border-[#E2DDD1] rounded-xl px-4 py-3.5">
          <div className="text-xs font-medium text-[#6B6155]">Housekeeping</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-amber-700 tabular-nums">
              {needsCleaning}
            </span>
            <span className="text-xs text-[#7D7366]">
              {arrivalsPending} arrivals left
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E2DDD1] rounded-xl px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#6B6155]">Maintenance</span>
            {onResetDemoData && (
              <button
                type="button"
                onClick={onResetDemoData}
                className="text-[11px] text-[#8A7D6D] hover:text-[#1B362D] transition-colors flex items-center gap-1"
                title="Restore initial Fort Peck Hotel sample records"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono text-2xl font-semibold tabular-nums ${
                activeMaintenance > 0 ? 'text-rose-700' : 'text-[#1B362D]'
              }`}
            >
              {activeMaintenance}
            </span>
            <span className="text-xs text-[#7D7366] font-mono tabular-nums">
              {outOfOrderRooms} OOO
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
