import React, { useState } from 'react';
import { Reservation, Guest, Room } from '../types/hotel';
import { HOTEL_PROFILE } from '../data/hotelProfile';
import { KeyRound, Check, RefreshCw } from 'lucide-react';

interface KeycardEncoderModalProps {
  reservation: Reservation;
  guest: Guest;
  room?: Room;
  onClose: () => void;
  onUpdateKeys: (reservationId: string, count: number, pin: string) => void;
}

export const KeycardEncoderModal: React.FC<KeycardEncoderModalProps> = ({
  reservation,
  guest,
  room,
  onClose,
  onUpdateKeys,
}) => {
  const [keysCount, setKeysCount] = useState(reservation.keysIssued || 2);
  const [passcode, setPasscode] = useState(reservation.lodgeEntryCode || '1934');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onUpdateKeys(reservation.id, keysCount, passcode);
    setSaved(true);
  };

  const handleGenerateNewPin = () => {
    setPasscode(String(Math.floor(1000 + Math.random() * 8999)));
    setSaved(false);
  };

  return (
    <div className="fixed inset-0 bg-[#141917]/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#DDD6C8] rounded-xl max-w-md w-full p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between pb-3 border-b border-[#ECE7DC]">
          <div>
            <h3 className="text-lg font-serif font-semibold text-[#1B362D] flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#9A6B3F]" />
              <span>Brass Key &amp; Lodge Entry Log</span>
            </h3>
            <p className="text-xs text-[#6B6155] mt-0.5">
              Numbered 1934 brass room keys and after-hours front porch keypad code.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6B6155] hover:text-[#1F1D1A] text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Heritage Brass Fob Card */}
        <div className="rounded-xl p-5 bg-[#1B362D] text-[#F7F4EE] space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-serif font-semibold text-[#D4A15E] tracking-wide">
              {HOTEL_PROFILE.name} · Est. 1934
            </span>
            <span className="font-mono text-[#D6CFC0]">
              {reservation.brassKeyTag || `BRASS-${room?.number || '---'}`}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-[#B7C7BF] block">Assigned Chalet Room</span>
            <div className="text-2xl font-serif font-bold text-[#F7F4EE]">
              Room {room?.number || '---'}
            </div>
            <div className="text-xs text-[#D6E2DC]">
              Floor {room?.floor} · {room?.typeName}
            </div>
          </div>

          <div className="pt-2.5 border-t border-[#2E4F43] flex items-end justify-between text-[11px]">
            <div>
              <span className="text-[#B7C7BF] block">Registered Guest</span>
              <span className="text-[#F7F4EE] font-medium">{guest.fullName}</span>
            </div>
            <div className="text-right">
              <span className="text-[#B7C7BF] block">Departure</span>
              <span className="text-[#F7F4EE] font-mono tabular-nums">
                {reservation.checkOutDate} · 11:00 AM
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="bg-[#FAF8F4] p-3 rounded-lg border border-[#E2DDD1] flex items-center justify-between">
            <div>
              <span className="text-[#1F1D1A] font-medium block">After-Hours Front Porch PIN</span>
              <span className="text-[#7D7366] text-[11px]">
                Unlocks the main cedar lobby door after 10:00 PM
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-bold text-[#1B362D] tracking-widest tabular-nums bg-white px-2.5 py-1 rounded border border-[#D8D0C0]">
                {passcode}
              </span>
              <button
                type="button"
                onClick={handleGenerateNewPin}
                className="p-1.5 text-[#6B6155] hover:text-[#1B362D] hover:bg-[#EFEAE0] rounded"
                title="Generate new entry PIN"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-[#4A453D] font-medium">Brass Keys Issued:</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setKeysCount(num);
                    setSaved(false);
                  }}
                  className={`w-8 h-7 rounded-md text-xs font-mono font-semibold transition-colors ${
                    keysCount === num
                      ? 'bg-[#1B362D] text-[#F7F4EE]'
                      : 'bg-[#FAF8F4] border border-[#D8D0C0] text-[#3D3831] hover:border-[#1B362D]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 ${
            saved
              ? 'bg-emerald-700 text-white'
              : 'bg-[#1B362D] hover:bg-[#142821] text-[#F7F4EE]'
          }`}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              <span>Logged {keysCount} Brass Key(s) &amp; Porch PIN</span>
            </>
          ) : (
            <>
              <KeyRound className="w-4 h-4" />
              <span>Update Key Ledger</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
