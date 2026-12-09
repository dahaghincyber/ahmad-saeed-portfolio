import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow text-muted">404 — Page not found</p>
      <h1 className="mt-5 text-[clamp(36px,7vw,80px)] font-medium leading-none tracking-[-0.03em] text-ink">
        Out of frame.
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-secondary">
        The page you are looking for does not exist. Return to the index to
        browse the selected works.
      </p>
      <p className="mt-3 font-arabic text-sm text-muted" dir="rtl">
        الصفحة التي تبحث عنها غير موجودة. عُد إلى الفهرس لتصفح الأعمال المختارة.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[10px] font-medium uppercase tracking-label text-canvas transition hover:bg-accent"
      >
        Back to index
      </Link>
    </div>
  );
}
