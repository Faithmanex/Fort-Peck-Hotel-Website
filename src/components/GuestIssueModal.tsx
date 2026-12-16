import React, { useState } from 'react';
import {
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceRequest,
  Room,
} from '../types/hotel';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import { Wrench, CheckCircle2, X, ArrowRight } from 'lucide-react';

interface GuestIssueModalProps {
  rooms: Room[];
  onSubmitGuestRequest: (
    req: Omit<MaintenanceRequest, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt'>
  ) => void;
  onSwitchToMaintenance: () => void;
  onClose: () => void;
}

export const GuestIssueModal: React.FC<GuestIssueModalProps> = ({
  rooms,
  onSubmitGuestRequest,
  onSwitchToMaintenance,
  onClose,
}) => {
  const [guestName, setGuestName] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[3]?.id || rooms[0]?.id || '');
  const [category, setCategory] = useState<MaintenanceCategory>('plumbing_tub');
  const [priority, setPriority] = useState<MaintenancePriority>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !title.trim() || !description.trim()) return;

    const room = rooms.find((r) => r.id === selectedRoomId);
    onSubmitGuestRequest({
      title: title.trim(),
      description: description.trim(),
      locationType: 'room',
      roomId: room?.id,
      roomNumber: room?.number,
      category,
      priority,
      status: 'open',
      submittedBy: `${guestName.trim()} (Guest)`,
      submittedByRole: 'guest',
      blocksRoomOccupancy: priority === 'critical',
    });

    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 bg-[#141917]/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="In-Stay Guest Maintenance Request"
    >
      <div className="bg-[#F7F4EE] border border-[#DDD6C8] rounded-xl max-w-lg w-full overflow-hidden shadow-2xl text-[#1F1D1A]">
        <div className="flex items-start justify-between px-6 py-4 border-b border-[#DDD6C8] bg-[#EFEAE0]">
          <div>
            <p className="text-xs text-[#6B5D4F]">In-Stay Guest Care · Fort Peck Hotel</p>
            <h3 className="text-xl font-serif font-semibold text-[#1B362D] mt-0.5">
              {submitted ? 'Request Sent to Maintenance' : 'Report a Room Issue'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close issue dialog"
            className="p-1.5 text-[#575148] hover:text-[#1B362D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 bg-[#EFEAE0] border border-[#DDD6C8] p-4 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-[#1B362D] shrink-0 mt-0.5" />
              <div className="text-xs text-[#3D3831] leading-relaxed">
                <p className="font-semibold text-[#1B362D] mb-1">
                  Thank you, {guestName}. Our engineering desk has received your ticket.
                </p>
                <p>
                  For urgent assistance, please stop by the cedar front desk or call{' '}
                  <span className="font-mono font-medium">{HOTEL_PROFILE.contact.directPhone}</span>.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToMaintenance();
                }}
                className="px-4 py-2 text-xs font-semibold text-[#1B362D] border border-[#1B362D] rounded-lg hover:bg-[#1B362D]/5 flex items-center gap-1.5"
              >
                <span>Track in Staff Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-xs font-semibold text-[#F7F4EE] bg-[#1B362D] rounded-lg hover:bg-[#142821]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#575148] font-medium mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Guest full name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                />
              </div>
              <div>
                <label className="block text-[#575148] font-medium mb-1">Room Number *</label>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 font-mono text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Room {r.number} (Floor {r.floor})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#575148] font-medium mb-1">Issue Type</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MaintenanceCategory)}
                  className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-[#1F1D1A]"
                >
                  <option value="plumbing_tub">Clawfoot Tub / Plumbing</option>
                  <option value="hvac_radiator">Steam Radiator / Heating</option>
                  <option value="lock_brass_key">Brass Key / Door Lock</option>
                  <option value="electrical_lighting">Lamp / Outlet / Lighting</option>
                  <option value="woodwork_porch">Window Sash / Porch / Furniture</option>
                  <option value="other">Other Room Request</option>
                </select>
              </div>
              <div>
                <label className="block text-[#575148] font-medium mb-1">Urgency</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as MaintenancePriority)}
                  className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-[#1F1D1A]"
                >
                  <option value="low">Low (Whenever convenient)</option>
                  <option value="medium">Medium (Today please)</option>
                  <option value="high">High (Impacting comfort)</option>
                  <option value="critical">Urgent (Needs immediate attention)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[#575148] font-medium mb-1">Brief Summary *</label>
              <input
                type="text"
                required
                placeholder="e.g. Radiator valve clicking, bathroom sconce bulb out"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-[#1F1D1A] focus:outline-none focus:border-[#1B362D]"
              />
            </div>

            <div>
              <label className="block text-[#575148] font-medium mb-1">Details *</label>
              <textarea
                rows={3}
                required
                placeholder="Let us know what needs attention and whether staff may enter while you are out..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white border border-[#D4CCB8] rounded-lg px-3 py-2 text-[#1F1D1A] focus:outline-none focus:border-[#1B362D] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#DDD6C8]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-[#575148] hover:text-[#1F1D1A]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE] font-semibold flex items-center gap-1.5"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Send to Maintenance Desk</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
