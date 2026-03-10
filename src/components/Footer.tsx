import { Instagram, Linkedin, PackageSearch } from "lucide-react";

export default function Footer() {
  // Detect environment to construct absolute URLs
  const isDev = process.env.NODE_ENV === "development";
  
  // 1. Define the specific hosts
  const businessHost = isDev ? "http://business.localhost:3000" : "https://business.validhub.net";
  const mainHost = isDev ? "http://localhost:3000" : "https://validhub.net";

  return (
    <footer className="w-full bg-white border-t border-slate-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        
        {/* Top Section: Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Brand Section (Spans 2 columns) */}
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl font-bold text-slate-900">ValidHub</span>
            </div>
            <p className="text-slate-500 text-sm mb-6 max-w-xs leading-relaxed">
              The world&apos;s first immutable review platform. Built on trust for zero-bias transparency.
            </p>
            <div className="flex gap-4">
              {/* Instagram */}
              <a href="#" className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-blue-500 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>

              {/* Product Hunt */}
              <a 
                href="https://www.producthunt.com/products/validhub" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-[#DA552F] transition-colors" 
                aria-label="Product Hunt"
              >
                <PackageSearch className="w-4 h-4" />
              </a>

              {/* LinkedIn */}
              <a href="#" className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-blue-700 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 1: Company (Points to Main Domain) */}
          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-slate-900 text-sm">Company</h4>
            <a href={`${mainHost}/about`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">About</a>
            <a href={`${mainHost}/blog`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">Blog</a>
            <a href={`${mainHost}/faq`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">FAQ</a>
            <a href={`${mainHost}/contact`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">Contact</a>
          </div>

          {/* Column 2: Business (Points to Business Subdomain) */}
          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-slate-900 text-sm">Business</h4>
            <a href={businessHost} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">
              Join Business
            </a>
            <a href={`${businessHost}/pricing`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">
              Plans & Pricing
            </a>
            <a href={`${businessHost}/compare`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">
              Why We Are Better
            </a>
          </div>

          {/* Column 3: Legal (Points to Main Domain) */}
          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-slate-900 text-sm">Legal</h4>
            <a href={`${mainHost}/terms`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">Terms and Conditions</a>
            <a href={`${mainHost}/privacy`} className="text-slate-500 text-sm hover:text-blue-600 transition-colors">Privacy Policy</a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-400 text-sm">
            &copy; {new Date().getFullYear()} ValidHub Inc. All rights reserved.
          </p>
          
          <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Systems Operational
          </div>
        </div>

      </div>
    </footer>
  );
}