"use client";

import Image from "next/image";
import { useState } from "react";
import { cn, getAvatarUrl } from "@/lib/utils";

interface AvatarProps {
  userId: string | number;
  name: string;
  photoUrl?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  showOnline?: boolean;
  verified?: boolean;
}

const sizes = {
  xs: 28,
  sm: 40,
  md: 56,
  lg: 80,
  xl: 120,
};

export function Avatar({
  userId,
  name,
  photoUrl,
  size = "md",
  className,
  showOnline,
  verified,
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const px = sizes[size];
  const src = imgError ? getAvatarUrl(userId, name) : (photoUrl || getAvatarUrl(userId, name));

  return (
    <div
      className={cn("relative flex-shrink-0", className)}
      style={{ width: px, height: px }}
    >
      <div
        className="w-full h-full rounded-full overflow-hidden bg-white/10 ring-2 ring-white/10"
        style={{ width: px, height: px }}
      >
        <Image
          src={src}
          alt={name}
          width={px}
          height={px}
          className="object-cover w-full h-full"
          onError={() => setImgError(true)}
          unoptimized={src.includes("dicebear")}
        />
      </div>
      {showOnline && (
        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#0f0f0f]" />
      )}
      {verified && (
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      )}
    </div>
  );
}
