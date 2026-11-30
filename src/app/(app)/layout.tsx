"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";
import { IconAsk, IconBook, IconCal, IconGear, IconUs } from "@/components/Icons";
import { WalkingCats } from "@/components/WalkingCats";
import { Splash } from "@/components/Splash";

const NAV = [
  { href: "/nos", label: "Nós", Icon: IconUs },
  { href: "/pedidos", label: "Pedidos", Icon: IconAsk },
  { href: "/calendario", label: "Calendário", Icon: IconCal },
  { href: "/contexto", label: "Contexto", Icon: IconBook },
  { href: "/ajustes", label: "Ajustes", Icon: IconGear },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { ready, session, me } = useApp();
  const router = useRouter();
  const path = usePathname();
  const fullscreen = path.startsWith("/checkin");
  const scroller = useRef<HTMLDivElement>(null);
  // cada tela nova começa do topo (a rolagem agora é do miolo, não da janela)
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [path]);

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/entrar");
    else if (!me || !me.onboarded_at) router.replace("/onboarding");
  }, [ready, session, me, router]);

  if (!ready || !session || !me?.onboarded_at) {
    return <Splash />;
  }

  return (
    <div className="app-shell mx-auto flex max-w-md flex-col">
      <div ref={scroller} className="app-scroll flex-1" data-testid="app-scroll">
        <div key={path} className={`page-in ${fullscreen ? "" : "pb-36"}`}>{children}</div>
      </div>
      {!fullscreen && <div className="pointer-events-none absolute inset-x-0" style={{ bottom: "calc(env(safe-area-inset-bottom) + 82px)" }}><div className="relative h-0"><WalkingCats /></div></div>}
      {!fullscreen && (
        <nav className="nav-float absolute inset-x-3 z-40 rounded-[30px] px-1.5 py-1.5" aria-label="Principal">
          <ul className="flex justify-around">
            {NAV.map(({ href, label, Icon }) => {
              const active = path === href || path.startsWith(href + "/");
              return (
                <li key={href}>
                  <Link href={href} className={`flex min-w-[62px] flex-col items-center gap-0.5 rounded-[18px] px-2 py-1.5 text-[11px] font-bold transition-colors ${active ? "bg-[var(--mint)] text-[var(--accent-text)]" : "text-[var(--muted)]"}`} aria-current={active ? "page" : undefined}>
                    <span key={active ? "on" : "off"} className={active ? "nav-pop" : undefined}><Icon size={24} /></span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
