"use client";

import { Plus, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

// Define Tier Limits
const TIER_LIMITS: Record<string, number> = {
  free: 1,
  lite: 2,
  pro: 3,
  advanced: 5,
};

// Define Slot Type
type TabSlot = 
  | { type: 'business'; id: string; name: string; logo: string | null }
  | { type: 'empty'; id: string; name: string; logo?: never };

interface BusinessTabsProps {
  currentTier: string;
  businesses: { id: string; name: string; logo: string | null }[];
  activeBusinessId: string | null;
  onSelect: (id: string | null) => void; 
}

export default function BusinessTabs({ 
  currentTier, 
  businesses, 
  activeBusinessId,
  onSelect 
}: BusinessTabsProps) {

  const tier = currentTier.toLowerCase();
  const maxSlots = TIER_LIMITS[tier] || 1;
  const slots: TabSlot[] = [];

  // Add Real Businesses
  businesses.forEach((biz) => {
    slots.push({ type: 'business', id: biz.id, name: biz.name, logo: biz.logo });
  });

  // Add "Empty" slots
  for (let i = slots.length; i < maxSlots; i++) {
    slots.push({ type: 'empty', id: `empty-${i}`, name: 'Empty Slot' });
  }

  const showLocked = maxSlots < 5;

  return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end gap-2 overflow-x-auto scrollbar-hide border-b border-slate-200">

          <span className="text-sm font-bold text-slate-400 tracking-wider mb-4 mr-2 shrink-0 select-none">
            Your Products:
          </span>
          
          {slots.map((slot) => {
            const isBusiness = slot.type === 'business';
            const isActive = activeBusinessId === slot.id;

            return (
              <button
                key={slot.id}
                onClick={() => onSelect(slot.id)}
                className={cn(
                  "group relative flex items-center gap-2.5 px-6 py-3 text-sm font-medium transition-all rounded-t-lg border-t border-x mb-[-1px]",
                  isActive 
                    ? "bg-white border-slate-200 text-slate-900 border-b-white z-10" 
                    : "bg-slate-50 border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                )}
              >
                {isBusiness ? (
                  <>
                    <div className="w-4 h-4 rounded-full overflow-hidden shrink-0 bg-slate-200 border border-slate-300">
                      {slot.logo ? (
                          <img src={slot.logo} alt="icon" className="w-full h-full object-cover" />
                      ) : (
                          <div className="w-full h-full flex items-center justify-center bg-indigo-600 text-[8px] text-white">
                              {slot.name.charAt(0)}
                          </div>
                      )}
                    </div>
                    <span className="truncate max-w-[120px]">{slot.name}</span>
                  </>
                ) : (
                  <>
                    <div className="w-4 h-4 rounded-full border border-dashed border-slate-400 flex items-center justify-center shrink-0">
                      <Plus className="w-2.5 h-2.5 text-slate-400" />
                    </div>
                    <span className="truncate opacity-50 italic">Empty</span>
                  </>
                )}
              </button>
            );
          })}

          {showLocked && (
              <div className="px-4 py-3 text-xs font-bold text-slate-300 flex items-center gap-2 select-none mb-0.5">
                  <Lock className="w-3 h-3" />
                  <span>Locked</span>
              </div>
          )}

        </div>
      </div>
  );
}