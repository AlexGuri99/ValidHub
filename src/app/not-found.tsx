import Link from "next/link";
import { Home, Ghost, Mail } from "lucide-react"; // Import Mail icon
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default function NotFound() {
  return (
    <div className={`min-h-screen bg-slate-50 flex items-center justify-center p-4 ${afacad.className}`}>
      
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full -z-10" />

      <div className="max-w-md w-full text-center space-y-8">
        
        {/* Animated Icon Container */}
        <div className="mx-auto w-24 h-24 bg-white border border-slate-200 rounded-3xl shadow-xl shadow-indigo-500/10 flex items-center justify-center mb-8 relative group">
            <div className="absolute inset-0 bg-indigo-50 rounded-3xl transform rotate-6 scale-90 group-hover:rotate-12 transition-transform -z-10" />
            <Ghost className="w-10 h-10 text-indigo-600 animate-bounce" />
        </div>

        <div className="space-y-4">
            <h1 className="text-8xl font-black text-slate-900 tracking-tighter">404</h1>
            <h2 className="text-2xl font-bold text-slate-800">You've ventured into the void.</h2>
            <p className="text-slate-500 leading-relaxed">
                The page you are looking for doesn't exist, has been moved, or perhaps... it never existed at all.
            </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            <Link 
                href="/" 
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
            >
                <Home className="w-4 h-4" />
                Return Home
            </Link>
            
            <a 
                href="mailto:contact@validhub.net" 
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all active:scale-95"
            >
                <Mail className="w-4 h-4" />
                Contact Support
            </a>
        </div>

      </div>
    </div>
  );
}