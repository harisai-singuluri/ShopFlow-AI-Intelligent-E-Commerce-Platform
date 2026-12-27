"use client";

import { useState } from "react";
import {
  Briefcase,
  Camera,
  Coffee,
  HardDrive,
  Headphones,
  Keyboard,
  LampDesk,
  Layers,
  Monitor,
  Package,
  Speaker,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ArtworkTheme {
  match: RegExp;
  image: string;
  surface: string;
  accent: string;
  iconColor: string;
  label: string;
  Icon: typeof Package;
}

const THEMES: ArtworkTheme[] = [
  {
    match: /headphone|audio|aud-/i,
    image: "/images/products/headphones.jpg",
    surface: "from-slate-100 via-indigo-50/70 to-slate-200/70",
    accent: "bg-indigo-600/10 ring-indigo-500/15",
    iconColor: "text-indigo-700",
    label: "Audio",
    Icon: Headphones,
  },
  {
    match: /keyboard|key-/i,
    image: "/images/products/keyboard.jpg",
    surface: "from-zinc-100 via-slate-100 to-zinc-200/80",
    accent: "bg-slate-900/6 ring-slate-900/10",
    iconColor: "text-slate-800",
    label: "Peripherals",
    Icon: Keyboard,
  },
  {
    match: /lamp|light|desk-lamp/i,
    image: "/images/products/desk-lamp.jpg",
    surface: "from-amber-50/80 via-stone-50 to-orange-100/50",
    accent: "bg-amber-500/12 ring-amber-500/15",
    iconColor: "text-amber-700",
    label: "Lighting",
    Icon: LampDesk,
  },
  {
    match: /monitor|display|mon-/i,
    image: "/images/products/monitor.jpg",
    surface: "from-sky-50/80 via-slate-50 to-indigo-100/60",
    accent: "bg-sky-600/10 ring-sky-500/15",
    iconColor: "text-sky-700",
    label: "Displays",
    Icon: Monitor,
  },
  {
    match: /bag|backpack|commute/i,
    image: "/images/products/backpack.jpg",
    surface: "from-slate-100 via-blue-50/60 to-slate-200/80",
    accent: "bg-blue-700/10 ring-blue-700/15",
    iconColor: "text-blue-800",
    label: "Carry",
    Icon: Briefcase,
  },
  {
    match: /mug|tumbler|cup|ceramic/i,
    image: "/images/products/tumbler.jpg",
    surface: "from-stone-100 via-neutral-50 to-amber-50/70",
    accent: "bg-stone-700/8 ring-stone-700/12",
    iconColor: "text-stone-700",
    label: "Everyday",
    Icon: Coffee,
  },
  {
    match: /cam|webcam|photo/i,
    image: "/images/products/webcam.jpg",
    surface: "from-slate-100 via-slate-50 to-violet-100/60",
    accent: "bg-violet-600/10 ring-violet-500/15",
    iconColor: "text-violet-700",
    label: "Video",
    Icon: Camera,
  },
  {
    match: /dock|hub-/i,
    image: "/images/products/dock.jpg",
    surface: "from-neutral-100 via-slate-50 to-zinc-200/60",
    accent: "bg-slate-800/8 ring-slate-800/12",
    iconColor: "text-slate-700",
    label: "Workspace",
    Icon: Layers,
  },
  {
    match: /mat|felt|wool/i,
    image: "/images/products/desk-mat.jpg",
    surface: "from-stone-100 via-slate-50 to-amber-50/50",
    accent: "bg-stone-800/8 ring-stone-800/12",
    iconColor: "text-stone-700",
    label: "Workspace",
    Icon: Layers,
  },
  {
    match: /charger|pwr|gan|power/i,
    image: "/images/products/charger.jpg",
    surface: "from-emerald-50/70 via-slate-50 to-teal-100/50",
    accent: "bg-emerald-600/10 ring-emerald-600/15",
    iconColor: "text-emerald-700",
    label: "Power",
    Icon: Zap,
  },
  {
    match: /speaker|spk-/i,
    image: "/images/products/speaker.jpg",
    surface: "from-emerald-50/50 via-stone-50 to-slate-200/60",
    accent: "bg-teal-700/10 ring-teal-700/15",
    iconColor: "text-teal-800",
    label: "Sound",
    Icon: Speaker,
  },
  {
    match: /ssd|drive|nvme|storage/i,
    image: "/images/products/ssd.jpg",
    surface: "from-slate-100 via-indigo-50/50 to-sky-100/60",
    accent: "bg-indigo-700/10 ring-indigo-600/15",
    iconColor: "text-indigo-800",
    label: "Storage",
    Icon: HardDrive,
  },
];

const FALLBACK_THEME: Omit<ArtworkTheme, "match" | "image"> = {
  surface: "from-slate-100 via-slate-50 to-indigo-50/60",
  accent: "bg-indigo-600/10 ring-indigo-500/15",
  iconColor: "text-slate-700",
  label: "Catalog",
  Icon: Package,
};

function resolveTheme(sku: string, name: string): ArtworkTheme | null {
  const key = `${sku} ${name}`;
  return THEMES.find((entry) => entry.match.test(key)) ?? null;
}

export function getProductCategory(sku: string, name: string): string {
  return resolveTheme(sku, name)?.label ?? FALLBACK_THEME.label;
}

export function getProductImagePath(sku: string, name: string): string | null {
  return resolveTheme(sku, name)?.image ?? null;
}

export function ProductArtwork({
  sku,
  name,
  size = "card",
  className,
}: {
  sku: string;
  name: string;
  size?: "thumb" | "card" | "hero";
  className?: string;
}) {
  const theme = resolveTheme(sku, name);
  const [imageFailed, setImageFailed] = useState(false);

  const sizeStyles = {
    thumb: "h-12 w-14 shrink-0 rounded-xl",
    card: "aspect-[4/3] w-full rounded-xl",
    hero: "aspect-[4/3] w-full rounded-2xl",
  }[size];

  if (theme && !imageFailed) {
    return (
      <div
        className={cn(
          "relative overflow-hidden bg-slate-100",
          sizeStyles,
          className,
        )}
      >
        {/* Using standard img so local catalog assets load cleanly with zero extra config */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={theme.image}
          alt={name}
          loading={size === "hero" ? "eager" : "lazy"}
          onError={() => setImageFailed(true)}
          className={cn(
            "h-full w-full object-cover object-center transition-transform duration-500 ease-out",
            size === "card" && "group-hover:scale-[1.04]",
            size === "hero" && "hover:scale-[1.02]",
          )}
        />
        {size !== "thumb" && (
          <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-700 shadow-xs ring-1 ring-slate-900/6 backdrop-blur-xs">
            {theme.label}
          </span>
        )}
      </div>
    );
  }

  const fallback = theme ?? FALLBACK_THEME;
  const Icon = fallback.Icon;

  const iconSizes = {
    thumb: "h-5 w-5",
    card: "h-12 w-12 stroke-[1.5]",
    hero: "h-24 w-24 stroke-[1.3]",
  }[size];

  const ringSizes = {
    thumb: "h-9 w-9 rounded-lg",
    card: "h-24 w-24 rounded-3xl",
    hero: "h-44 w-44 rounded-[2.5rem]",
  }[size];

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-gradient-to-br",
        fallback.surface,
        sizeStyles,
        className,
      )}
    >
      <div
        className={cn(
          "relative flex items-center justify-center shadow-xs ring-1 ring-inset backdrop-blur-xs transition-transform duration-300 group-hover:scale-105",
          fallback.accent,
          ringSizes,
        )}
      >
        <Icon className={cn(fallback.iconColor, iconSizes)} />
      </div>
      {size !== "thumb" && (
        <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 shadow-2xs ring-1 ring-slate-200/70">
          {fallback.label}
        </span>
      )}
    </div>
  );
}
