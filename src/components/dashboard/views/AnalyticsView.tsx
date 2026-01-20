"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { BarChart3 } from "lucide-react";
import {
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';

interface Props {
  businessId: string;
}

interface AnalyticsPoint {
  date: string;
  total: number;
  gold: number;
  silver: number;
}

export default function AnalyticsView({ businessId }: Props) {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsPoint[]>([]);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false);
  
  // Default range: Last 30 days
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });

  const [activeMetrics, setActiveMetrics] = useState({
    total: true,
    gold: false,
    silver: false
  });

  const supabase = createClient();

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsAnalyticsLoading(true);

      const { data: reviews, error } = await supabase
        .from('reviews')
        .select('created_at, verification_type')
        .eq('business_id', businessId)
        .gte('created_at', `${dateRange.from}T00:00:00`)
        .lte('created_at', `${dateRange.to}T23:59:59`)
        .order('created_at', { ascending: true });

      if (error) {
        console.error("Analytics Error:", error);
        setIsAnalyticsLoading(false);
        return;
      }

      // Process Data: Group by Day
      const groupedData: Record<string, AnalyticsPoint> = {};

      // Fill gaps
      let currentDate = new Date(dateRange.from);
      const endDate = new Date(dateRange.to);

      while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        groupedData[dateStr] = { date: dateStr, total: 0, gold: 0, silver: 0 };
        currentDate.setDate(currentDate.getDate() + 1);
      }

      // Fill values
      reviews?.forEach((review) => {
        const dateStr = new Date(review.created_at).toISOString().split('T')[0];
        if (groupedData[dateStr]) {
          groupedData[dateStr].total += 1;
          if (review.verification_type === 'gold') groupedData[dateStr].gold += 1;
          if (review.verification_type === 'silver') groupedData[dateStr].silver += 1;
        }
      });

      setAnalyticsData(Object.values(groupedData));
      setIsAnalyticsLoading(false);
    };

    fetchAnalytics();
  }, [businessId, dateRange]);

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
      
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">From</label>
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
              className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">To</label>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
              className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex bg-white rounded-lg border border-slate-200 p-1 shadow-sm">
          <button
            onClick={() => setActiveMetrics(prev => ({ ...prev, total: !prev.total }))}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${activeMetrics.total ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMetrics.total ? 'bg-indigo-500' : 'bg-slate-300'}`} />
            Total
          </button>
          <button
            onClick={() => setActiveMetrics(prev => ({ ...prev, gold: !prev.gold }))}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${activeMetrics.gold ? 'bg-yellow-50 text-yellow-700' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMetrics.gold ? 'bg-yellow-500' : 'bg-slate-300'}`} />
            Gold
          </button>
          <button
            onClick={() => setActiveMetrics(prev => ({ ...prev, silver: !prev.silver }))}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${activeMetrics.silver ? 'bg-slate-100 text-slate-700' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMetrics.silver ? 'bg-slate-500' : 'bg-slate-300'}`} />
            Silver
          </button>
        </div>
      </div>

      {/* The Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm min-h-[400px]">
        {isAnalyticsLoading ? (
          <div className="h-[350px] flex items-center justify-center">
            <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
          </div>
        ) : analyticsData.length > 0 ? (
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getDate()}/${date.getMonth() + 1}`;
                  }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} labelStyle={{ color: '#64748b', marginBottom: '0.5rem', fontSize: '12px', fontWeight: 'bold' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />

                {activeMetrics.total && (
                  <Area type="monotone" dataKey="total" name="Total Reviews" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" activeDot={{ r: 6, strokeWidth: 0 }} />
                )}
                {activeMetrics.gold && (
                  <Area type="monotone" dataKey="gold" name="Gold Verified" stroke="#eab308" strokeWidth={3} fillOpacity={1} fill="url(#colorGold)" />
                )}
                {activeMetrics.silver && (
                  <Area type="monotone" dataKey="silver" name="Silver Verified" stroke="#64748b" strokeWidth={3} fill="transparent" strokeDasharray="5 5" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[350px] flex flex-col items-center justify-center text-slate-400">
            <BarChart3 className="w-10 h-10 mb-2 opacity-50" />
            <p>No data found for this period.</p>
          </div>
        )}
      </div>
    </div>
  );
}