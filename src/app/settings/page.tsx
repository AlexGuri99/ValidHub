import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // Calculate join date
  const joinDate = new Date(user.created_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <main className={`${afacad.className} min-h-screen bg-slate-50 text-slate-900`}>
      <HeaderWrapper />

      <div className="pt-32 pb-20 max-w-3xl mx-auto px-6 sm:px-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Account Settings</h1>

        {/* Section 1: Profile Info */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 mb-8">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Profile Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Email Address
                    </label>
                    <div className="text-slate-900 font-medium bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl">
                        {user.email}
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Member Since
                    </label>
                    <div className="text-slate-900 font-medium bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl">
                        {joinDate}
                    </div>
                </div>
            </div>
        </div>

        {/* Section 2: Security & Actions */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 mb-8">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Security & Account</h2>
            
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <button className="flex-1 px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold rounded-xl transition-all shadow-sm">
                        Change Email
                    </button>
                    <button className="flex-1 px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold rounded-xl transition-all shadow-sm">
                        Change Password
                    </button>
                </div>
                
                <button className="w-full px-5 py-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold rounded-xl transition-all flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    Delete Account
                </button>
            </div>
        </div>

        {/* Section 3: Preferences (Switches) */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Preferences</h2>

            <div className="space-y-6">
                
                {/* Switch 1 */}
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-bold text-slate-900">Personalized Recommendations</p>
                        <p className="text-sm text-slate-500">Allow ValidHub to suggest companies based on your history.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100" />

                {/* Switch 2 */}
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-bold text-slate-900">Weekly Newsletter</p>
                        <p className="text-sm text-slate-500">Receive updates on top-rated businesses and verified trends.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}