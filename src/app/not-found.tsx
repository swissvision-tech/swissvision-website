import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center bg-ink text-ivory">
      <div className="container-lux py-32">
        <p className="eyebrow text-brand-soft">404</p>
        <h1 className="display mt-6 text-5xl sm:text-6xl">This page can&rsquo;t be found.</h1>
        <Link href="/" className="btn-light mt-12">
          Return home
        </Link>
      </div>
    </main>
  );
}
