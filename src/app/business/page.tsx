import BusinessLanding from "@/components/BusinessLanding";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export default function BusinessHome() {
    return (
        <main className={afacad.className}>
            <BusinessLanding />
        </main>
    );
}