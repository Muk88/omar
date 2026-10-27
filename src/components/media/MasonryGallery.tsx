"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ImageRef } from "@/lib/types";

type Item = { image: ImageRef; caption?: string };
type Labels = { close: string; prev: string; next: string };

/** Masonry photo grid with a keyboard-accessible lightbox. Images lazy-load below the fold. */
export function MasonryGallery({ items, labels }: { items: Item[]; labels: Labels }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setIndex(null);
    el.addEventListener("keydown", onKey);
    el.addEventListener("close", onClose);
    return () => {
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("close", onClose);
    };
  }, [step]);

  const current = index === null ? null : items[index];

  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
        {items.map((item, i) => (
          <li key={item.image.src + i} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => open(i)}
              className="group relative block w-full overflow-hidden rounded-2xl bg-tint text-left shadow-soft"
            >
              <Image
                src={item.image.src}
                alt={item.image.alt}
                width={item.image.width}
                height={item.image.height}
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                placeholder={item.image.blurDataURL ? "blur" : "empty"}
                blurDataURL={item.image.blurDataURL}
                className="h-auto w-full transition duration-500 group-hover:scale-105"
              />
              {item.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3 pt-10 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  {item.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={current?.caption ?? current?.image.alt}
        className="m-auto h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/90"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {current && (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-4" onClick={(e) => e.target === e.currentTarget && close()}>
            <div className="relative h-[75svh] w-full max-w-5xl">
              <Image src={current.image.src} alt={current.image.alt} fill sizes="100vw" className="object-contain" />
            </div>
            {current.caption && <p className="max-w-2xl text-center text-sm text-white/85">{current.caption}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => step(-1)} aria-label={labels.prev} className="grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-amber hover:text-ink">
                <ChevronLeft aria-hidden />
              </button>
              <button type="button" onClick={close} aria-label={labels.close} className="grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-amber hover:text-ink">
                <X aria-hidden />
              </button>
              <button type="button" onClick={() => step(1)} aria-label={labels.next} className="grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-amber hover:text-ink">
                <ChevronRight aria-hidden />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
