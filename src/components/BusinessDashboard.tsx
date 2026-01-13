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

// Define a simple interface for the business data we expect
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

export default function BusinessDashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  
  // State
  const [isLoading, setIsLoading] = useState(true);
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  
  const supabase = createClient();

  // Helper to format date as dd-mm-yyyy
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  useEffect(() => {
    const fetchBusinessData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch the business linked to this user
        // We join 'business_admins' with 'businesses'
        const { data, error } = await supabase
          .from('business_admins')
          .select(`
            businesses (
              id,
              name,
              logo,
              domain,
              plan_tier,
              created_at,
              overall_rating,
              total_reviews_count,
              gold_reviews_count,
              silver_reviews_count
            )
          `)
          .eq('profile_id', user.id)
          .maybeSingle();

        if (error) {
          console.error("Error fetching business:", error);
        }

        // Supabase returns the joined data in a nested object based on the table name
        // @ts-ignore - Supabase types can be tricky with joins, assuming structure is correct
        if (data && data.businesses) {
          // @ts-ignore
          setBusiness(data.businesses);
        }
      } catch (error) {
        console.error("Unexpected error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBusinessData();
  }, []);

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

  // Helper to render the main content based on state
  const renderContent = () => {
    if (activeTab === "Dashboard") {
      if (isLoading) {
        return (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
          </div>
        );
      }

      // --- EMPTY STATE (No Business) ---
      if (!business) {
        return (
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center border border-indigo-50">
                 <Building2 className="w-8 h-8 text-indigo-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">
                  No Business Linked
                </h3>
                <p className="text-slate-500 text-sm">
                  Looks like you don't have a business or a product listed yet.
                </p>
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
      
      // --- DASHBOARD CONTENT (Business Exists) ---
      return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* 1. Header Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" />

            <div className="flex items-center gap-5">
              {/* Logo */}
              <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center overflow-hidden shadow-inner">
                 {business.logo ? (
                   <img src={business.logo} alt="Logo" className="w-full h-full object-cover" />
                 ) : (
                   <span className="text-3xl font-bold text-slate-300">{business.name.charAt(0)}</span>
                 )}
              </div>

              {/* Info */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-2xl font-bold text-slate-900">{business.name}</h2>
                  <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${
                    business.plan_tier === 'pro' || business.plan_tier === 'enterprise' 
                      ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                      : 'bg-emerald-50 text-emerald-600 border-emerald-100'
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
                   Member since: {formatDate(business.created_at)}
                </div>
              </div>
            </div>

            {/* Rating Box */}
            <div className="flex flex-col items-end">
               <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Overall Rating</div>
               <div className="flex items-center gap-2">
                 <span className="text-4xl font-black text-slate-900">{Number(business.overall_rating).toFixed(1)}</span>
                 <div className="flex flex-col items-start">
                    <div className="flex text-yellow-400">
                       {[...Array(5)].map((_, i) => (
                         <Star 
                           key={i} 
                           className={`w-4 h-4 ${i < Math.round(business.overall_rating) ? "fill-current" : "text-slate-200"}`} 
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
             
             {/* Total Reviews */}
             <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                    <Activity className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-slate-500">Total Reviews</span>
                </div>
                <div className="text-3xl font-black text-slate-900">{business.total_reviews_count}</div>
             </div>

             {/* Gold Reviews */}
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

             {/* Silver Reviews */}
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

    // Placeholder for other tabs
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
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all ${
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
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-600 rounded-xl hover:bg-red-50 transition-all"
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