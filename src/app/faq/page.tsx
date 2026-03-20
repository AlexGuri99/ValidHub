import FAQ from "@/components/faq";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
// Import your font constant if it's exported from layout, 
// or define it here if you're using it locally.
import { afacad } from "@/lib/fonts";

export const metadata = {
  title: "FAQ | ValidHub",
  description: "Common questions about Zero-Knowledge proofs, verified reviews, and how ValidHub protects your privacy.",
};

export default function FAQPage() {
  return (
    <main className={`${afacad.className} min-h-screen flex flex-col bg-white antialiased`}>
      <Header />
      
      <div className="pt-32 pb-16 bg-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Help Center
          </h1>
          <p className="mt-4 text-lg text-slate-500 max-w-2xl leading-relaxed">
            Everything you need to know about our Zero-Knowledge verification 
            and how we&apos;re building a more transparent review ecosystem.
          </p>
        </div>
      </div>

      <div className="flex-grow">
        <FAQ />
      </div>

      <Footer />
    </main>
  );
}