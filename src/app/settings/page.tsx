import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { Afacad_Flux } from "next/font/google";
import SettingsButtons from "@/components/SettingsButtons";

const afacad = Afacad_Flux({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export default async function SettingsPage() {
    const supabase = await createClient();
    // Updated
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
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

                    {/* Replaced the static buttons with the interactive component */}
                    <SettingsButtons />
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