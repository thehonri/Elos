/** Tela de abertura: a logo da Elo se enche de cor, em loop, enquanto carrega. */
export function Splash() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[var(--bg)]" aria-busy aria-label="Carregando o Elo">
      <div className="flex flex-col items-center gap-5">
        <div className="splash-logo" role="img" aria-label="Elo" />
        <div className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => <span key={i} className="splash-dot" style={{ animationDelay: `${i * 0.16}s` }} />)}
        </div>
      </div>
    </main>
  );
}
