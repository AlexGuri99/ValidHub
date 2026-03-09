"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import BusinessHeader from "./BusinessHeader";
import ClaimBusinessModal from "./ClaimBusinessModal";
import PendingVerification from "./dashboard/PendingVerification";
import DashboardView from "./dashboard/views/DashboardView";
import AnalyticsView from "./dashboard/views/AnalyticsView";
import ReviewsManager from "./dashboard/ReviewsManager";
import BillingView from "./dashboard/views/BillingView";
import SeatsSettings from "./dashboard/SeatsSettings";
import WidgetsView from "./dashboard/views/WidgetsView";
import BusinessTabs from "./dashboard/BusinessTabs";
import EmptySlotView from "./dashboard/views/EmptySlotView";
import EmailInvitationsView from "./dashboard/views/EmailInvitationsView";

import { LayoutDashboard, BarChart3, Bell, CreditCard, Settings, LogOut, Building2, Plus, Layers, Mail, Menu, X } from "lucide-react";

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Data State
  const [accountTier, setAccountTier] = useState<string>("free");
  const [businesses, setBusinesses] = useState<BusinessData[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const supabase = createClient();

  useEffect(() => {
    const fetchBusinessData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        setUser(user);

        // 1. Fetch Subscription (Long-term Fix)
        // This checks the central 'subscriptions' table for the user's plan
        const { data: subData } = await supabase
          .from('subscriptions')
          .select('plan_tier')
          .eq('profile_id', user.id)
          .maybeSingle();

        // Default to 'free' if no record found
        const fetchedTier = subData?.plan_tier || 'free';
        setAccountTier(fetchedTier);

        // 2. Fetch Businesses
        const { data } = await supabase
          .from('business_admins')
          .select(`
            businesses (
              id, name, logo, domain, slug, created_at, 
              overall_rating, total_reviews_count, gold_reviews_count, silver_reviews_count,
              status, verification_token, paddle_subscription_id, plan_status, current_period_end
            )
          `)
          .eq('profile_id', user.id);

        if (data) {
          // @ts-expect-error: Complex join type mismatch with Supabase generated types
          const businessList = data.map(item => item.businesses).filter(Boolean) as BusinessData[];

          // 3. OVERRIDE: Apply the fetched Account Tier to all businesses
          const businessesWithTier = businessList.map(b => ({
            ...b,
            plan_tier: fetchedTier // Force every business to use the Account Tier
          }));

          setBusinesses(businessesWithTier);

          if (businessesWithTier.length > 0 && !activeBusinessId) {
            setActiveBusinessId(businessesWithTier[0].id);
          }
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBusinessData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  const activeBusiness = businesses.find(b => b.id === activeBusinessId);

  const currentTier = accountTier;

  useEffect(() => {
    const updateCounts = async () => {
      if (!activeBusinessId || activeBusinessId.startsWith('empty')) return;
      const { count } = await supabase
        .from('reviews')
        .select('*', { count: 'exact', head: true })
        .eq('business_id', activeBusinessId)
        .eq('viewed', false);
      setUnreadCount(count || 0);
    };
    updateCounts();
  }, [activeBusinessId, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const handleTabChange = (tabName: string) => {
    setActiveTab(tabName);
    if (tabName === "Notifications") setUnreadCount(0);
    setIsMobileMenuOpen(false);
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Email Invitations", icon: Mail },
    { name: "Analytics", icon: BarChart3 },
    { name: "Notifications", icon: Bell, badge: unreadCount > 0 },
    { name: "Widgets", icon: Layers },
    { name: "Billing", icon: CreditCard },
    { name: "Settings", icon: Settings },
  ];

  // Extract the Navigation UI to a reusable variable or component
  const NavigationLinks = () => (
    <nav className="space-y-1">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.name;
        return (
          <button
            key={item.name}
            onClick={() => handleTabChange(item.name)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all ${
              isActive
                ? "bg-indigo-50 text-indigo-600"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
            {item.name}
            {item.badge && (
              <span className="flex h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white ml-auto" />
            )}
          </button>
        );
      })}
    </nav>
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
        </div>
      );
    }

    if (businesses.length === 0) {
      return (
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 animate-in fade-in zoom-in-95 max-w-4xl mx-auto mt-12">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center border border-indigo-50">
              <Building2 className="w-8 h-8 text-indigo-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">No Business Linked</h3>
              <p className="text-slate-500 text-sm">Looks like you don&apos;t have a business or a product listed yet.</p>
            </div>
          </div>
          <button onClick={() => setIsClaimModalOpen(true)} className="flex-shrink-0 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center gap-2">
            <Plus className="w-5 h-5" /> Add and claim business
          </button>
        </div>
      );
    }

    if (!activeBusinessId || activeBusinessId.startsWith('empty')) {
      return <EmptySlotView onCreateClick={() => setIsClaimModalOpen(true)} planTier={currentTier} />;
    }

    if (activeBusiness?.status === 'pending_verification') {
      return <PendingVerification businessId={activeBusiness.id} businessName={activeBusiness.name} verificationToken={activeBusiness.verification_token || ""} />;
    }

    if (activeBusiness) {
      // 4. PASS THE EFFECTIVE TIER DOWN
      // Even if the DB says 'free' for this specific business, the UI will treat it as 'Pro'
      // based on your account level logic.
      const effectiveBusinessData = { ...activeBusiness, plan_tier: currentTier };
      switch (activeTab) {
        case "Dashboard": return <DashboardView business={effectiveBusinessData} />;
        case "Email Invitations": return <EmailInvitationsView business={effectiveBusinessData} />;
        case "Analytics": return <AnalyticsView businessId={activeBusiness.id} />;
        case "Notifications": return <ReviewsManager businessId={activeBusiness.id} />;
        case "Widgets": return <WidgetsView business={effectiveBusinessData} />;
        case "Billing": return <BillingView business={effectiveBusinessData} />;
        case "Settings": return <SeatsSettings
          businessId={activeBusiness.id}
          planTier={activeBusiness.plan_tier}
          businessName={activeBusiness.name}
          currentLogo={activeBusiness.logo}
        />
        default: return <DashboardView business={effectiveBusinessData} />;
      }
    }
    return null;
  };

  return (
    <div className="min-h-screen pt-32 pb-12 px-4 sm:px-8 bg-slate-50">

      {/* 1. REUSED HEADER COMPONENT */}
      <BusinessHeader activeTab="" onTabChange={() => { }} user={user} />

      {/* 2. TAB BAR */}
      {!isLoading && businesses.length > 0 && (
        <BusinessTabs
          currentTier={currentTier}
          businesses={businesses}
          activeBusinessId={activeBusinessId}
          onSelect={setActiveBusinessId}
        />
      )}

      {/* MOBILE MENU BUTTON (Visible only on mobile) */}
      {activeBusinessId && !activeBusinessId.startsWith('empty') && activeBusiness && (
        <div className="lg:hidden mt-6 mb-2">
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold rounded-lg shadow-sm w-full justify-center"
          >
            <Menu className="w-4 h-4" /> Menu: {activeTab}
          </button>
        </div>
      )}

      {/* MOBILE DRAWER OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[200] lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsMobileMenuOpen(false)}
          />
          
          {/* Drawer Content */}
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 shadow-2xl animate-in slide-in-from-left duration-200 flex flex-col">
            <div className="flex justify-between items-center mb-6 px-2">
              <span className="font-bold text-lg text-slate-900">Menu</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto">
               <NavigationLinks />
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
                <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all">
                    <LogOut className="w-4 h-4" /> Sign Out
                </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">

        {/* SIDEBAR */}
        {activeBusinessId && !activeBusinessId.startsWith('empty') && activeBusiness && (
          <aside className="w-64 flex-shrink-0 hidden lg:block">
            <div className="sticky top-32">
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4">
                <nav className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.name;
                    return (
                      <button
                        key={item.name}
                        onClick={() => handleTabChange(item.name)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-normal font-bold rounded-xl transition-all ${isActive
                          ? "bg-indigo-50 text-indigo-600"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                      >
                        <Icon className={`w-5 h-5 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                        {item.name}
                        {item.badge && (
                          <span className="flex h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white ml-auto" />
                        )}
                      </button>
                    );
                  })}
                </nav>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* MAIN VIEW */}
        <main className="flex-1 min-w-0">
          {activeBusinessId && !activeBusinessId.startsWith('empty') && (
            <div className="mb-6 mt-4">
              <h1 className="text-2xl font-bold text-slate-900">{activeTab}</h1>
            </div>
          )}
          {renderContent()}
        </main>
      </div>

      <ClaimBusinessModal
        isOpen={isClaimModalOpen}
        onClose={() => setIsClaimModalOpen(false)}
        onClaimSuccess={() => window.location.reload()}
      />
    </div>
  );
}