"use client";

import { useState, useRef } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { updateBusinessLogo } from "@/app/business/settings/actions";
import Image from "next/image";

interface Props {
  businessId: string;
  currentLogo: string | null;
  businessName: string;
}

export default function LogoUploader({ businessId, currentLogo, businessName }: Props) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentLogo);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    
    const file = e.target.files[0];
    
    // Optimistic Preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setIsUploading(true);

    // Prepare Upload
    const formData = new FormData();
    formData.append("logo", file);

    // Call Server Action
    const result = await updateBusinessLogo(businessId, formData);

    if (result.error) {
      alert(result.error);
      setPreview(currentLogo); // Revert on error
    } else {
      // Success: Next.js revalidatePath will refresh the data, 
      // but we keep the preview to avoid flickering
    }
    
    setIsUploading(false);
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
      {/* 1. Preview Circle */}
      <div className="relative group">
        <div className="w-24 h-24 rounded-2xl border border-slate-200 bg-white flex items-center justify-center overflow-hidden shadow-sm">
          {preview ? (
            <Image 
              src={preview} 
              alt="Logo" 
              fill
              className={`w-full h-full object-contain p-2 transition-opacity ${isUploading ? 'opacity-50' : 'opacity-100'}`} 
              unoptimized
            />
          ) : (
            <span className="text-4xl font-bold text-slate-300 select-none">
              {businessName.charAt(0)}
            </span>
          )}
          
          {/* Overlay Spinner */}
          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          )}
        </div>
      </div>

      {/* 2. Actions */}
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-bold text-slate-900">Your Logo</h3>
        <p className="text-sm text-slate-500 mb-1">
          <u>Recommended:</u> Max 2MB (PNG, JPG, WebP)
        </p>
        
        <div className="flex gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-lg transition-colors shadow-sm"
          >
            <UploadCloud className="w-3 h-3" />
            {currentLogo ? "Change Logo" : "Upload Logo"}
          </button>
          
          {/* Hidden Input */}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileSelect}
          />
        </div>
      </div>
    </div>
  );
}