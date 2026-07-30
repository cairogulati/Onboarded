import { useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { clubPhotos, photoUrl, type ClubPhoto } from '../data/clubPhotos';
import { cn } from '../utils/format';

const ROTATE_MS = 4500;

function Lightbox({ photo, onClose }: { photo: ClubPhoto; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-felt/80 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal
      aria-label={photo.alt}
      onClick={onClose}
    >
      <button
        type="button"
        className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-cream hover:bg-white/20"
        aria-label="Close"
        onClick={onClose}
      >
        <X className="h-5 w-5" />
      </button>
      <figure className="max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <img
          src={photoUrl(photo.file)}
          alt={photo.alt}
          className="max-h-[80vh] w-full rounded-2xl object-contain shadow-2xl"
        />
        {(photo.caption || photo.alt) && (
          <figcaption className="mt-3 text-center text-sm text-leaf">
            {photo.caption || photo.alt}
          </figcaption>
        )}
      </figure>
    </div>
  );
}

function HeroPhotoRotator({
  photos,
  onOpen,
}: {
  photos: ClubPhoto[];
  onOpen: (photo: ClubPhoto) => void;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (photos.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % photos.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [photos.length]);

  // Prefetch next image for smoother swaps
  useEffect(() => {
    if (photos.length < 2) return;
    const next = photos[(index + 1) % photos.length];
    const img = new Image();
    img.src = photoUrl(next.file);
  }, [index, photos]);

  return (
    <div className="relative h-56 w-full overflow-hidden sm:h-72 lg:h-full lg:min-h-[340px]">
      {photos.map((photo, i) => (
        <button
          key={photo.file}
          type="button"
          onClick={() => onOpen(photo)}
          aria-hidden={i !== index}
          tabIndex={i === index ? 0 : -1}
          className={cn(
            'absolute inset-0 block w-full text-left transition-opacity duration-700 ease-out',
            i === index ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none',
          )}
        >
          <img
            src={photoUrl(photo.file)}
            alt={photo.alt}
            className={cn(
              'h-full w-full object-cover',
              i === index && 'animate-[hero-photo-in_0.9s_ease-out]',
            )}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-felt/50 via-transparent to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-transparent lg:to-felt/20" />
          {(photo.caption || photo.alt) && i === index && (
            <span className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
              <span className="font-display text-sm font-semibold text-cream drop-shadow sm:text-base">
                {photo.caption || photo.alt}
              </span>
            </span>
          )}
        </button>
      ))}

      {photos.length > 1 && (
        <div className="absolute bottom-4 right-4 z-20 flex gap-1.5">
          {photos.map((photo, i) => (
            <button
              key={photo.file}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                setIndex(i);
              }}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === index ? 'w-5 bg-gold-soft' : 'w-1.5 bg-white/40 hover:bg-white/70',
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Banner: copy on the left, club photos rotating on the right.
 */
export function HeroBackdrop({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<ClubPhoto | null>(null);
  const photos = clubPhotos;
  const hasPhotos = photos.length > 0;

  return (
    <>
      <section className="banner-shell relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 overflow-hidden text-cream animate-fade-up">
        <div className="absolute inset-0 felt-texture" />
        <div
          className="pointer-events-none absolute -left-24 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full bg-felt-bright/15 blur-3xl sm:block"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute left-1/3 top-0 hidden h-40 w-40 -translate-y-1/2 rounded-full bg-gold/20 blur-3xl sm:block"
          aria-hidden
        />

        <div className="relative mx-auto grid w-full max-w-6xl lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch">
          <div className="relative z-10 px-4 py-10 sm:px-6 sm:py-16 md:py-20 lg:px-6 lg:py-24">
            {children}
          </div>

          {hasPhotos ? (
            <div className="relative z-10 lg:min-h-[360px]">
              <div className="absolute inset-0 hidden bg-gradient-to-r from-felt via-felt/40 to-transparent lg:block" />
              <div className="relative h-full overflow-hidden border-t border-white/10 lg:border-t-0 lg:hero-photo-blend">
                <HeroPhotoRotator photos={photos} onOpen={setActive} />
              </div>
            </div>
          ) : (
            <div className="relative hidden min-h-[280px] lg:block" aria-hidden>
              <div className="absolute inset-8 rounded-2xl border border-dashed border-white/15 bg-white/[0.03]" />
            </div>
          )}
        </div>
      </section>

      {active && <Lightbox photo={active} onClose={() => setActive(null)} />}
    </>
  );
}
