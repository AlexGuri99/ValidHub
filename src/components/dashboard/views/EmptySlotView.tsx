"use client";

import { Plus, LayoutGrid } from "lucide-react";

export default function EmptySlotView({ onCreateClick, planTier }: { onCreateClick: () => void, planTier: string }) {
  return (
    <div className="h-[60vh] w-full flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-300">
        <div className="w-full max-w-md text-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 hover:bg-slate-50 hover:border-indigo-200 transition-colors group">
            
            <div className="w-20 h-20 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <LayoutGrid className="w-10 h-10 text-indigo-200 group-hover:text-indigo-500 transition-colors" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-2">New Product Slot</h2>
            <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                Your <strong>{planTier}</strong> plan includes this extra slot. <br/>
                Add a new domain or product to manage its reputation.
            </p>

            <button 
                onClick={onCreateClick}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
            >
                <Plus className="w-5 h-5" />
                Create New Business
            </button>
        </div>
    </div>
  );
}