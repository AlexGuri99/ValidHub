"use client";

import { Shield, Lock, Mail, ArrowRight, Check, X } from "lucide-react";
import Link from "next/link";

export default function MiniComparison() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 md:px-6">

        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-3">
            The Value Equation
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Compare us to the
            <span className="text-slate-400 line-through decoration-rose-500 decoration-4"> old way.</span>
          </h3>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Stop paying "Ransomware" prices for features that should be free.
          </p>
        </div>

        {/* COMPACT TABLE */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden mb-12">

          {/* Table Header */}
          <div className="grid grid-cols-12 bg-slate-900 text-white p-6 items-center">
            <div className="col-span-5 md:col-span-4 font-bold text-lg md:text-xl">Feature</div>

            {/* Competitor Header */}
            <div className="col-span-3 md:col-span-4 text-center opacity-70">
              <div className="font-bold text-sm md:text-xl flex items-center justify-center gap-2">
                Legacy Platforms
                <div className="bg-red-500/20 p-1 rounded-full md:block hidden">
                  <X className="w-4 h-4 text-red-400" />
                </div>
              </div>
              <div className="text-[10px] uppercase tracking-wider hidden md:block mt-1">(Trustpilot, G2)</div>
            </div>

            {/* ValidHub Header */}
            <div className="col-span-4 md:col-span-4 text-center relative">
              <div className="font-bold text-lg md:text-2xl text-indigo-400 flex items-center justify-center gap-2">
                ValidHub
                <div className="bg-indigo-500/20 p-1 rounded-full md:block hidden">
                  <Check className="w-4 h-4 text-green-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Table Rows (Reordered) */}
          <div className="divide-y divide-slate-100">

            {/* 1. Starting Price */}
            <ComparisonRow
              feature="Starting Price"
              legacy="$250 - $600 / mo"
              validHub="$0 / mo"
              highlight
            />

            {/* 2. Monthly Invites (New) */}
            <ComparisonRow
              feature="Monthly Invites"
              legacy="Strict Caps (~100)"
              validHub="High Volume (500+)"
              icon={<Mail className="w-4 h-4 text-slate-400" />}
            />

            {/* 3. Contract Lock-in */}
            <ComparisonRow
              feature="Contract Lock-in"
              legacy="12 Months"
              validHub="None (Monthly/Annually)"
              icon={<Lock className="w-4 h-4 text-slate-400" />}
            />

            {/* 4. Verification Method */}
            <ComparisonRow
              feature="Verification Method"
              legacy="None (Weak)"
              validHub="Cryptographic (ZK)"
              validHubNote="100% Math Proof"
              icon={<Shield className="w-4 h-4 text-slate-400" />}
            />

          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center">
          <Link
            href="/compare"
            className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-500 hover:underline transition-all"
          >
            View full breakdown <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}

// ----------------------------------------------------------------------
// Helper Component
// ----------------------------------------------------------------------

interface RowProps {
  feature: string;
  legacy: string;
  validHub: string;
  validHubNote?: string;
  highlight?: boolean;
  icon?: React.ReactNode;
}

function ComparisonRow({ feature, legacy, validHub, validHubNote, highlight, icon }: RowProps) {
  return (
    <div className={`grid grid-cols-12 items-center p-5 md:p-6 ${highlight ? 'bg-indigo-50/50' : 'hover:bg-slate-50'} transition-colors`}>
      {/* Feature Name */}
      <div className="col-span-5 md:col-span-4 flex items-center gap-2 font-medium text-slate-700 text-sm md:text-base">
        <span className="hidden md:inline">{icon}</span>
        {feature}
      </div>

      {/* Competitor Value */}
      <div className="col-span-3 md:col-span-4 text-center text-slate-400 font-medium text-xs md:text-base decoration-slate-300">
        {legacy}
      </div>

      {/* ValidHub Value */}
      <div className="col-span-4 md:col-span-4 text-center">
        <div className="flex flex-col items-center justify-center">
          <span className={`font-bold text-sm md:text-lg ${highlight ? 'text-indigo-600' : 'text-slate-900'}`}>
            {validHub}
          </span>
          {validHubNote && (
            <span className="text-[10px] uppercase font-bold text-indigo-400 mt-0.5 hidden md:block">
              {validHubNote}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}