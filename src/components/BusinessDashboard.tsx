"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import ClaimBusinessModal from "./ClaimBusinessModal";
import { 
  LayoutDashboard, 
  BarChart3, 
  FileText, 
  CreditCard, 
  Settings, 
  LogOut,
  Building2,
  Plus,
  Globe,
  Star,
  ShieldCheck,
  UserCheck,
  Activity,
  Calendar
} from "lucide-react";
// 1. Import Recharts
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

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

// 2. Define Analytics Data Shape
interface AnalyticsPoint {
  date: string;
  total: number;
  gold: number;
  silver: number;
}

export default function BusinessDashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  
  // 3. Analytics State
  const [analyticsData, setAnalyticsData] = useState<AnalyticsPoint[]>([]);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false);
  // Default range: Last 30 days
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });
  // Toggles for the graph
  const [activeMetrics, setActiveMetrics] = useState({
    total: true,
    gold: false,
    silver: false
  });

  const supabase = createClient();

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  // --- Fetch Business Data ---
  useEffect(() => {
    const fetchBusinessData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('business_admins')
          .select(`
            businesses (
              id, name, logo, domain, plan_tier, created_at, 
              overall_rating, total_reviews_count, gold_reviews_count, silver_reviews_count
            )
          `)
          .eq('profile_id', user.id)
          .maybeSingle();

        if (data && data.businesses) {
          // @ts-ignore
          setBusiness(data.businesses);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBusinessData();
  }, []);

  // --- 4. Fetch Analytics Data ---
  useEffect(() => {
    // Only fetch if we are on the Analytics tab and have a business ID
    if (activeTab === 'Analytics' && business) {
      const fetchAnalytics = async () => {
        setIsAnalyticsLoading(true);

        const { data: reviews, error } = await supabase
          .from('reviews')
          .select('created_at, verification_type')
          .eq('business_id', business.id)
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
        
        // Initialize map with 0s for every day in range to avoid gaps in the graph
        let currentDate = new Date(dateRange.from);
        const endDate = new Date(dateRange.to);
        
        while (currentDate <= endDate) {
            const dateStr = currentDate.toISOString().split('T')[0];
            groupedData[dateStr] = { date: dateStr, total: 0, gold: 0, silver: 0 };
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Fill with actual data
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
    }
  }, [activeTab, dateRange, business]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Analytics", icon: BarChart3 },
    { name: "Reports", icon: FileText },
    { name: "Billing", icon: CreditCard },
    { name: "Settings", icon: Settings },
  ];

  // --- RENDERERS ---

  // 5. Render Analytics Tab
  const renderAnalytics = () => (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
      
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
        
        {/* Date Pickers */}
        <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">From</label>
                <input 
                    type="date" 
                    value={dateRange.from}
                    onChange={(e) => setDateRange(prev => ({...prev, from: e.target.value}))}
                    className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
                />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">To</label>
                <input 
                    type="date" 
                    value={dateRange.to}
                    onChange={(e) => setDateRange(prev => ({...prev, to: e.target.value}))}
                    className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
                />
            </div>
        </div>

        {/* Metric Toggles */}
        <div className="flex bg-white rounded-lg border border-slate-200 p-1 shadow-sm">
            <button 
                onClick={() => setActiveMetrics(prev => ({...prev, total: !prev.total}))}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${activeMetrics.total ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <div className={`w-2 h-2 rounded-full ${activeMetrics.total ? 'bg-indigo-500' : 'bg-slate-300'}`} />
                Total
            </button>
            <button 
                onClick={() => setActiveMetrics(prev => ({...prev, gold: !prev.gold}))}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${activeMetrics.gold ? 'bg-yellow-50 text-yellow-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <div className={`w-2 h-2 rounded-full ${activeMetrics.gold ? 'bg-yellow-500' : 'bg-slate-300'}`} />
                Gold
            </button>
            <button 
                onClick={() => setActiveMetrics(prev => ({...prev, silver: !prev.silver}))}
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
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorGold" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#eab308" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                            dataKey="date" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 12, fill: '#94a3b8'}} 
                            tickFormatter={(value) => {
                                const date = new Date(value);
                                return `${date.getDate()}/${date.getMonth()+1}`;
                            }}
                        />
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 12, fill: '#94a3b8'}} 
                        />
                        <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelStyle={{ color: '#64748b', marginBottom: '0.5rem', fontSize: '12px', fontWeight: 'bold' }}
                        />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                        
                        {activeMetrics.total && (
                            <Area 
                                type="monotone" 
                                dataKey="total" 
                                name="Total Reviews"
                                stroke="#6366f1" 
                                strokeWidth={3}
                                fillOpacity={1} 
                                fill="url(#colorTotal)" 
                                activeDot={{ r: 6, strokeWidth: 0 }}
                            />
                        )}
                        {activeMetrics.gold && (
                            <Area 
                                type="monotone" 
                                dataKey="gold" 
                                name="Gold Verified"
                                stroke="#eab308" 
                                strokeWidth={3}
                                fillOpacity={1} 
                                fill="url(#colorGold)" 
                            />
                        )}
                        {activeMetrics.silver && (
                            <Area 
                                type="monotone" 
                                dataKey="silver" 
                                name="Silver Verified"
                                stroke="#64748b" 
                                strokeWidth={3}
                                fill="transparent" 
                                strokeDasharray="5 5"
                            />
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

  // 6. Render Dashboard Tab
  const renderDashboard = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Header Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" />

        <div className="flex items-center gap-5">
            <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center overflow-hidden shadow-inner">
                {business?.logo ? (
                <img src={business.logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                <span className="text-3xl font-bold text-slate-300">{business?.name.charAt(0)}</span>
                )}
            </div>

            <div>
                <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold text-slate-900">{business?.name}</h2>
                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${
                    business?.plan_tier === 'pro' || business?.plan_tier === 'enterprise' 
                    ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                }`}>
                    {business?.plan_tier} Plan
                </span>
                </div>
                
                <a 
                href={business?.domain.startsWith('http') ? business.domain : `https://${business?.domain}`} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors"
                >
                <Globe className="w-3.5 h-3.5" />
                {business?.domain.replace(/^https?:\/\//, '')}
                </a>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
                <Calendar className="w-3.5 h-3.5" />
                Member since: {formatDate(business?.created_at || "")}
                </div>
            </div>
        </div>

        <div className="flex flex-col items-end">
            <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Overall Rating</div>
            <div className="flex items-center gap-2">
                <span className="text-4xl font-black text-slate-900">{Number(business?.overall_rating).toFixed(1)}</span>
                <div className="flex flex-col items-start">
                <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                        <Star 
                        key={i} 
                        className={`w-4 h-4 ${i < Math.round(business?.overall_rating || 0) ? "fill-current" : "text-slate-200"}`} 
                        />
                    ))}
                </div>
                <span className="text-xs text-slate-400 font-medium mt-0.5">Based on all reviews</span>
                </div>
            </div>
        </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                <Activity className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-500">Total Reviews</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{business?.total_reviews_count}</div>
            </div>

            <div className="bg-white border border-yellow-200 p-6 rounded-2xl shadow-sm bg-gradient-to-br from-yellow-50/50 to-white">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-yellow-100 text-yellow-700 rounded-lg border border-yellow-200">
                <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-yellow-800">Gold Verified</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{business?.gold_reviews_count}</div>
            <p className="text-xs text-yellow-700/70 mt-1 font-medium">ZK-Email Proofs</p>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                <UserCheck className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-500">Silver Verified</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{business?.silver_reviews_count}</div>
            <p className="text-xs text-slate-400 mt-1 font-medium">AI Document Analysis</p>
            </div>
        </div>
    </div>
  );

  // Helper to render the main content based on state
  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
            <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!business) {
        return (
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center border border-indigo-50">
                    <Building2 className="w-8 h-8 text-indigo-500" />
                </div>
                <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">No Business Linked</h3>
                <p className="text-slate-500 text-sm">Looks like you don't have a business or a product listed yet.</p>
                </div>
            </div>
            <button 
                onClick={() => setIsClaimModalOpen(true)}
                className="flex-shrink-0 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center gap-2"
            >
                <Plus className="w-5 h-5" />
                Add and claim business
            </button>
            </div>
        );
    }

    // 7. Routing logic
    if (activeTab === "Dashboard") {
        return renderDashboard();
    }

    if (activeTab === "Analytics") {
        return renderAnalytics();
    }

    return (
      <div className="p-12 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
        <p className="text-slate-400 font-medium">Content for {activeTab} goes here...</p>
      </div>
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-100px)] pt-32 max-w-7xl mx-auto px-6 sm:px-8 gap-8">
      {/* SIDEBAR */}
      <aside className="w-64 flex-shrink-0">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 sticky top-32">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-normal font-bold rounded-xl transition-all ${
                    isActive 
                      ? "bg-indigo-50 text-indigo-600" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                  {item.name}
                </button>
              );
            })}
            <div className="my-4 h-px bg-slate-100" />
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 text-normal font-bold text-red-600 rounded-xl hover:bg-red-50 transition-all"
            >
              <LogOut className="w-5 h-5" />
              Sign out
            </button>
          </nav>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 min-h-[500px]">
          <div className="flex items-center justify-between mb-6">
             <h1 className="text-2xl font-bold text-slate-900">{activeTab}</h1>
             {business && activeTab === 'Dashboard' && (
               <span className="text-xs font-mono text-slate-300">ID: {business.id.split('-')[0]}</span>
             )}
          </div>
          {renderContent()}
        </div>
      </main>

      {/* MODAL */}
      <ClaimBusinessModal 
        isOpen={isClaimModalOpen} 
        onClose={() => setIsClaimModalOpen(false)} 
      />
    </div>
  );
}