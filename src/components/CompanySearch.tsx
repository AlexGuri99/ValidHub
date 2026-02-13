"use client";

import { useState, useEffect, useRef } from "react";
import { searchCompanies } from "@/app/actions";
import Link from "next/link";
import Image from "next/image";

// Define the shape of your business data
type Business = {
  id: string;
  name: string;
  slug: string;
  domain: string;
  logo?: string | null;
};

export default function CompanySearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Debounce Logic: Wait 300ms after typing stops before searching
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setIsLoading(true);
        const data = await searchCompanies(query);
        setResults(data || []);
        setIsLoading(false);
        setIsOpen(true);
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Close dropdown if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    if (query) {
      // Perform full search action (e.g. navigate to search results page)
      console.log("Searching for:", query);
    }
  };

  return (
    <div ref={wrapperRef} className="relative group w-full">
      <input
        type="text"
        placeholder="Enter company..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.length >= 2 && setIsOpen(true)}
        className="w-full bg-slate-50 border border-slate-300 text-slate-900 px-5 py-4 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-400"
      />

      {/* Search Button */}
      <button
        onClick={handleSearch}
        className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-500 text-white px-6 rounded-lg font-bold shadow-md shadow-blue-600/10 transition-all active:scale-95"
      >
        {isLoading ? (
          <span className="animate-spin inline-block h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
        ) : (
          "Search"
        )}
      </button>

      {/* Dropdown Results */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {results.length > 0 ? (
            <ul>
              {results.map((company) => (
                <li key={company.id} className="border-b border-slate-50 last:border-none">
                  <Link
                    href={`/company/${company.slug}`}
                    className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-white border border-slate-100 rounded-lg p-1 flex items-center justify-center shadow-sm">
                      {company.logo ? (
                        <Image 
                          src={company.logo} 
                          alt={company.name} 
                          width={52} 
                          height={52} 
                          className="object-contain w-full h-full"
                          unoptimized
                        />
                      ) : (
                        <Image
                          src={`https://www.google.com/s2/favicons?domain=${company.domain}&sz=64`}
                          alt="favicon"
                          width={24}
                          height={24}
                          className="w-6 h-6 opacity-70"
                          unoptimized
                        />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{company.name}</p>
                      <p className="text-xs text-slate-400">{company.domain}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-4 text-center">
              <p className="text-sm text-slate-500">No companies found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}