"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { SocialIcon } from "@/components/icons/SocialIcon";

/** Share buttons tuned for how people share in Kenya: WhatsApp first. */
export function ShareLinks({ url, title, label }: { url: string; title: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "WhatsApp", icon: "whatsapp" as const, href: `https://wa.me/?text=${t}%20${u}` },
    { name: "X", icon: "x" as const, href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { name: "Facebook", icon: "facebook" as const, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  ];
  const btn = "grid size-11 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-brand hover:bg-brand hover:text-white";
  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 text-sm font-bold text-ink">{label}</span>
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${l.name}`} className={btn}>
          <SocialIcon platform={l.icon} className="size-4" />
        </a>
      ))}
      <button
        type="button"
        className={btn}
        aria-label={`${label}: copy link`}
        onClick={async () => {
          await navigator.clipboard?.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}
      </button>
    </div>
  );
}
