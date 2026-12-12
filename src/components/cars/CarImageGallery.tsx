"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  make: string;
  model: string;
  image_url: string | null;
  images: string[] | null;
  soldOut: boolean;
};

const SWIPE_THRESHOLD = 48;

export function CarImageGallery({ make, model, image_url, images, soldOut }: Props) {
  const allImages = useMemo(() => {
    const main =
      image_url || images?.[0] || "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80";
    return Array.from(new Set([main, ...(images ?? [])])).filter(Boolean);
  }, [image_url, images]);

  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const lastDrag = useRef(0);
  const canSwipe = allImages.length > 1;

  const goTo = useCallback(
    (next: number) => {
      if (allImages.length < 1) return;
      setIndex(((next % allImages.length) + allImages.length) % allImages.length);
    },
    [allImages.length],
  );

  const finishDrag = useCallback(() => {
    const delta = lastDrag.current;
    setDragging(false);
    setDrag(0);
    lastDrag.current = 0;
    if (!canSwipe) return;
    if (delta <= -SWIPE_THRESHOLD) setIndex((i) => (i + 1) % allImages.length);
    else if (delta >= SWIPE_THRESHOLD) setIndex((i) => (i - 1 + allImages.length) % allImages.length);
  }, [allImages.length, canSwipe]);

  useEffect(() => {
    if (index >= allImages.length) setIndex(0);
  }, [allImages.length, index]);

  useEffect(() => {
    if (!canSwipe) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goTo(index - 1);
      if (e.key === "ArrowRight") goTo(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSwipe, goTo, index]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canSwipe) return;
    startX.current = e.clientX;
    lastDrag.current = 0;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const next = e.clientX - startX.current;
    lastDrag.current = next;
    setDrag(next);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    finishDrag();
  };

  return (
    <div className="space-y-4">
      <div
        className="relative aspect-video overflow-hidden rounded-2xl bg-slate-100 lg:aspect-[4/3]"
        role="region"
        aria-roledescription="carousel"
        aria-label={`${make} ${model} photos`}
      >
        <div
          className={`absolute inset-0 flex ${canSwipe ? "touch-pan-y cursor-grab select-none active:cursor-grabbing" : ""}`}
          style={{
            transform: `translateX(calc(${-index * 100}% + ${drag}px))`,
            transition: dragging ? "none" : "transform 280ms ease",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {allImages.map((src, i) => (
            <div key={src} className="relative h-full w-full shrink-0 basis-full">
              <Image
                src={src}
                alt={`${make} ${model}${allImages.length > 1 ? ` photo ${i + 1}` : ""}`}
                fill
                className="pointer-events-none object-cover"
                priority={i === 0}
                draggable={false}
                unoptimized
              />
            </div>
          ))}
        </div>
        {soldOut && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/60">
            <span className="rounded-lg bg-red-600 px-6 py-3 text-xl font-bold text-white shadow-xl">
              SOLD OUT
            </span>
          </div>
        )}
        {canSwipe ? (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow-md transition hover:bg-white"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow-md transition hover:bg-white"
              aria-label="Next photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
              {allImages.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition ${
                    i === index ? "w-5 bg-white" : "w-2 bg-white/60"
                  }`}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index ? true : undefined}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
      {canSwipe ? (
        <div className="grid grid-cols-4 gap-2">
          {allImages.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative aspect-video overflow-hidden rounded-lg bg-slate-100 transition hover:ring-2 hover:ring-brand-500 ${
                i === index ? "ring-2 ring-brand-600" : ""
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image
                src={src}
                alt={`${make} ${model} photo ${i + 1}`}
                fill
                className="object-cover"
                unoptimized
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
