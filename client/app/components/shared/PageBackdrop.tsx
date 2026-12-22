/**
 * Taft Avenue on both sides of the page, under a black layer. It stays still while the page
 * scrolls. Phones and tablets have no room for it, so they never download it.
 */
export default function PageBackdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 hidden bg-ink lg:block">
      <img
        src="/taft-avenue-1600.webp"
        srcSet="/taft-avenue-1600.webp 1600w, /taft-avenue-2560.webp 2560w"
        sizes="100vw"
        alt=""
        loading="lazy"
        className="size-full object-cover"
      />
      <div className="absolute inset-0 bg-black/60" />
    </div>
  );
}
