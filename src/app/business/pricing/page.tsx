import { createClient } from "@/utils/supabase/server";
import PricingUI from "./PricingUI"; 
import { Afacad_Flux } from "next/font/google";

// 2. Configure the font
const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default async function BusinessPricingPage() {
  // 1. Initialize Supabase (Server Side)
  const supabase = await createClient();

  // 2. Get Current User
  const { data: { user } } = await supabase.auth.getUser();

  let businessId = undefined;

  // 3. Fetch Business ID if logged in
  if (user) {
    const { data: business } = await supabase
      .from("businesses")
      .select("id")
      .eq("created_by", user.id)
      .maybeSingle();
      
    businessId = business?.id;
  }

  // 4. Render the UI and apply the font class
  return (
    <div className={afacad.className}>
      <PricingUI 
        businessId={businessId} 
        userEmail={user?.email} 
      />
    </div>
  );
}