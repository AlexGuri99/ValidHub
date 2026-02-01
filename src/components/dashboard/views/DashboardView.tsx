"use client";

import Link from "next/link";
import {
  Globe, Star, ShieldCheck, UserCheck, Activity, Calendar, ExternalLink
} from "lucide-react";

interface BusinessData {
  id: string;
  name: string;
  logo: string | null;
  domain: string;
  plan_tier: string;
  created_at: string;
  overall_rating: number;
  total_reviews_count: number;
  gold_reviews_count: number;
  silver_reviews_count: number;
}

interface DashboardViewProps {
  business: BusinessData;
}

const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  const day = date.getUTCDate();
  const month = date.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  const year = date.getUTCFullYear();

  return `${day}-${month}-${year}`;
};

export default function DashboardView({ business }: DashboardViewProps) {

  const isDev = process.env.NODE_ENV === "development";
  const mainHost = isDev ? "http://localhost:3000" : "https://validhub.net";

  // Clean the domain (remove https:// and trailing /) for the URL path
  const cleanDomain = business.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* 1. Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" />

        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center overflow-hidden shadow-inner">
            {business.logo ? (
              <img src={business.logo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-slate-300">{business.name.charAt(0)}</span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link
                href={`${mainHost}/company/${cleanDomain}`}
                className="hover:underline hover:text-indigo-600 transition-colors"
                target="_blank"
              >
                <h2 className="text-2xl font-bold text-slate-900">{business.name}</h2>
              </Link>
              <ExternalLink className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 transition-colors" />
              <span className={`px-2 py-0.5 text-[14px] font-bold uppercase tracking-wider rounded-full border ${business.plan_tier === 'advanced' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                  business.plan_tier === 'pro' ? 'bg-red-50 text-red-700 border-red-200' :
                    business.plan_tier === 'lite' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      'bg-slate-100 text-slate-600 border-slate-200'
                }`}>
                {business.plan_tier} Plan
              </span>
            </div>

            <a
              href={business.domain.startsWith('http') ? business.domain : `https://${business.domain}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              {business.domain.replace(/^https?:\/\//, '')}
            </a>

            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
              <Calendar className="w-3.5 h-3.5" />
              Member since: {formatDate(business.created_at || "")}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Overall Rating</div>
          <div className="flex items-center gap-2">
            <span className="text-4xl font-black text-slate-900">{Number(business.overall_rating).toFixed(1)}</span>
            <div className="flex flex-col items-start">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.round(business.overall_rating || 0) ? "fill-current" : "text-slate-200"}`}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-400 font-medium mt-0.5">Based on all reviews</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-blue-200 p-6 rounded-2xl shadow-sm bg-gradient-to-br from-blue-50/50 to-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg border border-blue-200">
              <Activity className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-slate-500">Total Reviews</span>
          </div>
          <div className="text-3xl font-black text-slate-900">{business.total_reviews_count}</div>
        </div>

        <div className="bg-white border border-yellow-200 p-6 rounded-2xl shadow-sm bg-gradient-to-br from-yellow-50/50 to-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-100 text-yellow-700 rounded-lg border border-yellow-200">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-yellow-800">Gold Verified</span>
          </div>
          <div className="text-3xl font-black text-slate-900">{business.gold_reviews_count}</div>
          <p className="text-xs text-yellow-700/70 mt-1 font-medium">ZK-Email Proofs</p>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-slate-500">Silver Verified</span>
          </div>
          <div className="text-3xl font-black text-slate-900">{business.silver_reviews_count}</div>
          <p className="text-xs text-slate-400 mt-1 font-medium">AI Document Analysis</p>
        </div>
      </div>

    </div>
  );
}