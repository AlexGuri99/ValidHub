"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  LayoutDashboard, 
  BarChart3, 
  FileText, 
  CreditCard, 
  Settings, 
  LogOut, 
  Contact
} from "lucide-react";

export default function BusinessDashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Analytics", icon: BarChart3 },
    { name: "Reports", icon: FileText },
    { name: "Billing", icon: CreditCard },
    { name: "Contact us", icon: Contact },
    { name: "Settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-[calc(100vh-100px)] pt-34 max-w-7xl mx-auto px-6 sm:px-8 gap-8">
      {/* SIDEBAR */}
      <aside className="w-50 flex-shrink-0">
        <div className="bg-white border border-slate-400 rounded-2xl shadow-sm p-4 sticky top-24">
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
        <div className="bg-white border border-slate-400 rounded-2xl shadow-sm p-8 min-h-[500px]">
          <h1 className="text-2xl font-bold text-slate-900 mb-6">{activeTab}</h1>
          
          <div className="p-12 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
            <p className="text-slate-400 font-medium">Content for {activeTab} goes here...</p>
          </div>
        </div>
      </main>
    </div>
  );
}