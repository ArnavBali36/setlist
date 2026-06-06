import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Setlist — concert tracker',
  description: 'Log the shows you go to. See real stats on your year.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="border-b border-neutral-200 dark:border-neutral-800">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight">setlist</Link>
            <div className="flex gap-6 text-sm">
              <Link href="/concerts" className="hover:underline">Concerts</Link>
              <Link href="/artists" className="hover:underline">Artists</Link>
              <Link href="/venues" className="hover:underline">Venues</Link>
              <Link href="/u/arnav/stats" className="hover:underline">Stats</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
        <footer className="mt-16 border-t border-neutral-200 px-6 py-6 text-center text-xs text-neutral-500 dark:border-neutral-800">
          Postgres-backed. Joins are real.
        </footer>
      </body>
    </html>
  );
}
