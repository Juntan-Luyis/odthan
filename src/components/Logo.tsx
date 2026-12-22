import Image from 'next/image';
import Link from 'next/link';
/** Logo officiel (public/brand/odthan-logo.png, carré 2000×2000, fond noir) — utilisé tel quel, sans retouche. */
export function LogoMark({ className = 'h-10 w-10 rounded-lg' }: { className?: string }) {
  return <Image src="/brand/odthan-logo.png" alt="ODTHAN" width={2000} height={2000} priority className={className} />;
}
export function Logo({ href = '/', dark = false, sub }: { href?: string; dark?: boolean; sub?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="ODTHAN">
      <LogoMark className={`h-11 w-11 shrink-0 rounded-xl ${dark ? 'ring-1 ring-white/25' : ''}`} />
      <span className="leading-tight">
        <span className={`block text-base font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>ODTHAN</span>
        {sub && <span className={`block text-[11px] ${dark ? 'text-neutral-400' : 'text-neutral-500'}`}>{sub}</span>}
      </span>
    </Link>
  );
}
