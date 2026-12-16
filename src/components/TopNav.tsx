import React from 'react';
import { Wrench, Grid, Sparkles, Users, Plus, Globe } from 'lucide-react';
import { HOTEL_PROFILE } from '../data/hotelProfile';

export type StaffTab = 'reception' | 'room_tracker' | 'optimizer' | 'maintenance';

interface TopNavProps {
  activeTab: StaffTab;
  setActiveTab: (tab: StaffTab) => void;
  onOpenWalkIn: () => void;
  onSwitchToPublicWebsite: () => void;
  openTicketsCount: number;
  unassignedCount: number;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenWalkIn,
  onSwitchToPublicWebsite,
  openTicketsCount,
  unassignedCount,
}) => {
  const navItems: Array<{
    id: StaffTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
    countTone?: 'amber' | 'rose';
  }> = [
    { id: 'reception', label: 'Front Desk', icon: <Users className="w-4 h-4" /> },
    { id: 'room_tracker', label: 'Rooms', icon: <Grid className="w-4 h-4" /> },
    {
      id: 'optimizer',
      label: 'Auto-Assign',
      icon: <Sparkles className="w-4 h-4" />,
      count: unassignedCount > 0 ? unassignedCount : undefined,
      countTone: 'amber',
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      icon: <Wrench className="w-4 h-4" />,
      count: openTicketsCount > 0 ? openTicketsCount : undefined,
      countTone: 'rose',
    },
  ];

  return (
    <header className="border-b border-[#E2DDD1] bg-white/95 backdrop-blur-md sticky top-0 z-40 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#reception"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('reception');
            }}
            className="flex items-baseline gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <span className="text-lg font-serif font-semibold tracking-tight text-[#1B362D] group-hover:text-[#142821] transition-colors">
              {HOTEL_PROFILE.name}
            </span>
            <span className="text-xs font-medium text-[#8A7D6D] hidden sm:inline">
              Staff Desk
            </span>
          </a>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Staff navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#EFEAE0] text-[#1B362D] font-semibold'
                      : 'text-[#5C554B] hover:text-[#1B362D] hover:bg-[#F7F4EE]'
                  }`}
                >
                  <span className={isActive ? 'text-[#1B362D]' : 'text-[#8A7D6D]'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums ${
                        item.countTone === 'rose' ? 'text-rose-700' : 'text-[#9A6B3F]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Two Crisp Single-Line Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSwitchToPublicWebsite}
              className="px-3 py-2 text-xs font-medium text-[#1B362D] bg-white border border-[#D8D0C0] rounded-lg hover:bg-[#F7F4EE] transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#9A6B3F]" />
              <span>Guest Website</span>
            </button>

            <button
              type="button"
              onClick={onOpenWalkIn}
              className="px-3.5 py-2 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] hover:bg-[#142821] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Walk-In</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & Mobile Sub-Navigation (Clean single row, zero crowding) */}
      <div className="lg:hidden border-t border-[#ECE7DC] bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto py-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#1B362D] font-semibold shadow-xs border border-[#E2DDD1]'
                    : 'text-[#5C554B] hover:text-[#1B362D]'
                }`}
              >
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums ${
                      item.countTone === 'rose' ? 'text-rose-700' : 'text-[#9A6B3F]'
                    }`}
                  >
                    ({item.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
