import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LotusGlyph } from "@/components/shared/Ornamentals";

export interface SidebarMenuItem {
  id: string;
  label: string;
  href: string;
  active?: boolean;
  icon?: React.ReactNode;
  onClick?: () => void;
}

interface PublicSidebarProps {
  title: string;
  headerStyle?: "maroon" | "cream";
  items: SidebarMenuItem[];
  quoteMarathi: string;
  quoteAttribution?: string;
}

export function PublicSidebar({
  title,
  headerStyle = "cream",
  items,
  quoteMarathi,
}: PublicSidebarProps) {
  return (
    <aside className="space-y-5">
      {/* Sidebar Menu Card */}
      <div className="devotional-card overflow-hidden">
        {headerStyle === "maroon" ? (
          <div className="bg-gradient-to-r from-[#7D0808] to-[#5B0000] px-4 py-3 flex items-center justify-center gap-2 border-b border-[#F4B400]/40">
            <LotusGlyph className="w-5 h-4" variant="gold" />
            <h3 className="font-devotional text-base font-bold text-[#FFF4DF]">{title}</h3>
          </div>
        ) : (
          <div className="px-4 py-3 flex items-center justify-center gap-2 border-b border-[#E5C17B] bg-[#FDF1D6]">
            <LotusGlyph className="w-5 h-4" variant="maroon" />
            <h3 className="font-devotional text-base font-bold text-[#650000]">{title}</h3>
          </div>
        )}

        <nav className="p-2.5 space-y-1.5" aria-label={title}>
          {items.map((item) => {
            const content = (
              <span
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all ${
                  item.active
                    ? "bg-gradient-to-r from-[#8B0000] to-[#5C0000] text-[#FFF8EB] shadow-md font-semibold"
                    : "text-[#4A1C12] hover:bg-[#F7E0B5]/70 hover:text-[#650000]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon && (
                    <span className={item.active ? "text-[#F4B400]" : "text-[#B86E14]"}>
                      {item.icon}
                    </span>
                  )}
                  <span>{item.label}</span>
                </span>
                {item.active && <ArrowRight className="w-3.5 h-3.5 text-[#FFD56B]" />}
              </span>
            );

            if (item.onClick) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="w-full text-left"
                >
                  {content}
                </button>
              );
            }

            return (
              <Link key={item.id} href={item.href} className="block">
                {content}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Devotional Sunset Quote Card */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-[#DFA94B] shadow-md aspect-[4/4.6] bg-[#E89B3C]">
        <img
          src="/images/devotee-sunrise.jpg"
          alt="Devotee in prayer at sunrise"
          className="absolute inset-0 w-full h-full object-cover brightness-105 saturate-115"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,236,184,0.68) 0%, rgba(255,214,126,0.18) 46%, rgba(45,8,2,0.12) 100%)",
          }}
        />
        {/* Decorative Gold Inner Border & Corner Filigree */}
        <div className="absolute inset-2 rounded-xl border border-[#C77E12]/60 pointer-events-none">
          <span className="absolute -top-0.5 -left-0.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#8B0000]/65 rounded-tl-md" />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#8B0000]/65 rounded-tr-md" />
          <span className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#F4B400]/80 rounded-bl-md" />
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#F4B400]/80 rounded-br-md" />
        </div>
        <div className="relative z-10 p-5 text-center">
          <p
            className="font-marathi text-lg sm:text-xl font-bold text-[#650000] leading-snug"
            style={{ textShadow: "0 1px 8px rgba(255, 246, 214, 0.95)" }}
          >
            “{quoteMarathi}”
          </p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="h-[1px] w-7 bg-[#9A4E10]" />
            <LotusGlyph className="w-5 h-3.5" variant="maroon" />
            <span className="h-[1px] w-7 bg-[#9A4E10]" />
          </div>
        </div>
      </div>
    </aside>
  );
}
