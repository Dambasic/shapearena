import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { type GalleryCategory, type GalleryItem } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

const CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Main Gym',
  'Zumba & Group Fitness',
  'Workout Equipment',
  'Fitness Studio',
];

export function GallerySection() {
  const { config } = useSiteConfig();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filteredItems =
    selectedCategory === 'All'
      ? config.gallery
      : config.gallery.filter((item) => item.category === selectedCategory);

  const activeItem: GalleryItem | null =
    activeIndex !== null && filteredItems[activeIndex] ? filteredItems[activeIndex] : null;

  const openLightbox = (index: number) => {
    setActiveIndex(index);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeLightbox = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setActiveIndex(null);
  };

  const showPrev = () => {
    if (activeIndex === null || filteredItems.length === 0) return;
    setActiveIndex((activeIndex - 1 + filteredItems.length) % filteredItems.length);
  };

  const showNext = () => {
    if (activeIndex === null || filteredItems.length === 0) return;
    setActiveIndex((activeIndex + 1) % filteredItems.length);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const handleBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.bottom &&
          rect.left <= event.clientX &&
          event.clientX <= rect.right;
        if (!inside) {
          dialog.close();
        }
      };
      dialog.addEventListener('click', handleBackdropClick);
      return () => dialog.removeEventListener('click', handleBackdropClick);
    }
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filteredItems.length]);

  return (
    <section
      id="gallery"
      className="border-t border-[#E4D8C1] bg-[#F2ECE0] py-20 text-[#141414] sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.24em] uppercase text-[#A47212]">
            Inside The Studio
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl lg:text-5xl">
            Explore Our Fitness Studio
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            A welcoming space designed to help women move, grow, and achieve their fitness goals.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          role="group"
          aria-label="Gallery Categories"
        >
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setActiveIndex(null);
                }}
                aria-pressed={isSelected}
                className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A47212] ${
                  isSelected
                    ? 'bg-[#0A0A0A] text-[#F5C542] shadow-md'
                    : 'border border-[#D9CEB8] bg-white text-neutral-800 hover:border-[#C8922B] hover:text-[#0A0A0A]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Responsive Masonry-Inspired Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
          {filteredItems.map((item, idx) => {
            const colSpan =
              filteredItems.length === 1
                ? 'md:col-span-12'
                : item.aspect === 'wide'
                  ? 'md:col-span-7'
                  : 'md:col-span-5';

            return (
              <figure
                key={item.id}
                className={`${colSpan} group relative overflow-hidden rounded-2xl border border-[#E5D9C3] bg-[#141414] shadow-[0_12px_36px_rgba(10,10,10,0.08)]`}
              >
                <button
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={`View larger photo: ${item.title} (${item.category})`}
                  className="relative block aspect-[16/11] w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542] md:aspect-auto md:h-[340px] lg:h-[390px]"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    width={1100}
                    height={825}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/35 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 px-3 py-1 text-xs font-semibold text-[#FCE38A] backdrop-blur-sm">
                      {item.category}
                    </span>

                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#0A0A0A]/75 text-white transition-colors group-hover:border-[#F5C542] group-hover:text-[#F5C542]">
                      <Expand className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <figcaption className="absolute inset-x-5 bottom-5">
                    <p className="font-display text-xl font-bold text-white sm:text-2xl">
                      {item.title}
                    </p>
                    {item.isPlaceholder && (
                      <p className="mt-1 text-xs font-medium text-[#E5B84B]">
                        Studio Preview Placeholder • Editable in Admin Panel
                      </p>
                    )}
                  </figcaption>
                </button>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Native <dialog> Lightbox */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="lightbox-title"
        className="sa-lightbox-dialog w-full overflow-hidden"
        onClose={() => setActiveIndex(null)}
      >
        {activeItem && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5B84B]">
                  {activeItem.category}
                </p>
                <h1 id="lightbox-title" className="font-display text-lg font-bold text-white sm:text-xl">
                  {activeItem.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                autoFocus
                aria-label="Close image lightbox"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#F5C542] hover:text-[#F5C542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-black">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.alt}
                className="max-h-[68dvh] w-full object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous gallery image"
                    className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 text-[#FCE38A] backdrop-blur-sm transition-colors hover:bg-[#F5C542] hover:text-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next gallery image"
                    className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 text-[#FCE38A] backdrop-blur-sm transition-colors hover:bg-[#F5C542] hover:text-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3 text-xs text-neutral-300 sm:px-6">
              <span>{activeItem.caption}</span>
              <span className="font-semibold text-[#E5B84B]">
                {(activeIndex ?? 0) + 1} / {filteredItems.length}
              </span>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
