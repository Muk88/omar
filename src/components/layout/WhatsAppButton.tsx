import { SocialIcon } from "@/components/icons/SocialIcon";

/** Floating WhatsApp contact button. Hidden until a number is set in Site Settings. */
export function WhatsAppButton({ number, label }: { number: string; label: string }) {
  const digits = number.replace(/\D/g, "");
  if (!digits) return null;
  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-ink shadow-lift transition hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <SocialIcon platform="whatsapp" className="size-7" />
    </a>
  );
}
