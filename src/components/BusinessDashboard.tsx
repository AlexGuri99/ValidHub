"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import ClaimBusinessModal from "./ClaimBusinessModal";
import PendingVerification from "./dashboard/PendingVerification";
import DashboardView from "./dashboard/views/DashboardView";
import AnalyticsView from "./dashboard/views/AnalyticsView";
import ReviewsManager from "./dashboard/ReviewsManager";
import BillingView from "./dashboard/views/BillingView";
import SeatsSettings from "./dashboard/SeatsSettings";
import WidgetsView from "./dashboard/views/WidgetsView";

import {
  LayoutDashboard,
  BarChart3,
  Bell,
  CreditCard,
  Settings,
  LogOut,
  Building2,
  Plus,
  Layers
} from "lucide-react";

// Types
export interface BusinessData {
  id: string;
  name: string;
  logo: string | null;
  domain: string;
  slug: string;
  plan_tier: string;
  created_at: string;
  overall_rating: number;
  total_reviews_count: number;
  gold_reviews_count: number;
  silver_reviews_count: number;
  status: string;
  verification_token?: string;
  paddle_subscription_id?: string;
  plan_status?: string;
  current_period_end?: string;
}

export default function BusinessDashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0); //Red dot

  const supabase = createClient();

  useEffect(() => {
    const fetchBusinessData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
          .from('business_admins')
          .select(`
            businesses (
              id, name, logo, domain,slug, plan_tier, created_at, 
              overall_rating, total_reviews_count, gold_reviews_count, silver_reviews_count,
              status, verification_token, paddle_subscription_id, plan_status, current_period_end
            )
          `)
          .eq('profile_id', user.id)
          .maybeSingle();

        if (data && data.businesses) {
          const businessData = Array.isArray(data.businesses) ? data.businesses[0] : data.businesses;
          setBusiness(businessData);
          // 2. 👇 Fetch Unread Reviews Count (For Red Dot)
          const { count } = await supabase
            .from('reviews')
            .select('*', { count: 'exact', head: true })
            .eq('business_id', businessData.id)
            .eq('viewed', false); // Only count unviewed

          setUnreadCount(count || 0);
        }
      } catch (error) {
        console.error("Error:", error);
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

  // 👇 Function to clear dot when tab is clicked
  const handleTabChange = (tabName: string) => {
    setActiveTab(tabName);
    if (tabName === "Notifications") {
      // We don't clear unreadCount immediately so the user sees the "New" badges in the list first.
      // The ReviewsManager component will handle marking them as read.
      setUnreadCount(0);
    }
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Analytics", icon: BarChart3 },
    { name: "Notifications", icon: Bell, badge: unreadCount > 0 },
    { name: "Widgets", icon: Layers },
    { name: "Billing", icon: CreditCard },
    { name: "Settings", icon: Settings },
  ];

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

    // --- 2. PENDING VERIFICATION STATE (Use New Component) ---
    if (business.status === 'pending_verification') {
      return (
        <PendingVerification
          businessId={business.id}
          businessName={business.name}
          verificationToken={business.verification_token || ""}
        />
      );
    }

    // Routing logic
    switch (activeTab) {
      case "Dashboard":
        return <DashboardView business={business} />;
      case "Analytics":
        return <AnalyticsView businessId={business.id} />;
      case "Notifications":
        return <ReviewsManager businessId={business.id} />;
      case "Widgets":
        return <WidgetsView business={business} />;
      case "Billing":
        return <BillingView business={business} />;
      case "Settings":
        return <SeatsSettings businessId={business.id} planTier={business.plan_tier} />;
      default:
        return <DashboardView business={business} />;
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-12 px-4 sm:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto flex gap-8">
        {/* SIDEBAR */}
        <aside className="w-64 flex-shrink-0 hidden lg:block">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 sticky top-32">
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setActiveTab(item.name)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-normal font-bold rounded-xl transition-all ${isActive
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                    {item.name}
                    {/* 👇 Red Dot Badge */}
                    {item.badge && (
                      <span className="flex h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white" />
                    )}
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
        <main className="flex-1 w-full min-w-0">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">{activeTab}</h1>
          </div>
          {renderContent()}
        </main>
      </div>

      {/* MODAL */}
      <ClaimBusinessModal
        isOpen={isClaimModalOpen}
        onClose={() => setIsClaimModalOpen(false)}
        onClaimSuccess={() => window.location.reload()}
      />
    </div>
  );
}