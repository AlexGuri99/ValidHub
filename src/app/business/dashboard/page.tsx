export const dynamic = 'force-dynamic';

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import BusinessDashboard from "@/components/BusinessDashboard";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/business"); // Redirect to Landing if not logged in
  }

  return (
    <div className={afacad.className}>
        <BusinessDashboard />
    </div>
  );
}