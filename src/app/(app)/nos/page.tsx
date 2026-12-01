"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { sb, api } from "@/lib/supabase";
import { useApp } from "@/lib/app-context";
import { todayIn, weekStart, nowParts, fmtDay } from "@/lib/dates";
import { addDays, predict, PHASES, type Prediction } from "@/lib/cycle";
import { myLog, partnerLog, myCycles, partnerCycles, moodValue, type DailyLog, type PartnerDaily } from "@/lib/data";
import { MOOD_LABEL, MOOD_SIMPLE_LABEL, REACTIONS, touchLabel, requestLabel, PARTNER_TIP } from "@/lib/content";
import { suggest, type SuggestionCard } from "@/lib/suggest";
import { dayInfo, guideFor, type DayInfo } from "@/lib/cycle-guide";
import { HEALTH } from "@/lib/pets";
import { Face, EmptyFace } from "@/components/Face";
import { Cats, catMoodFor } from "@/components/Cats";
import { IconPause, IconPlay, IconVault, IconCards, IconGift, IconMail, IconCheck, IconPaw, IconBook2, IconChart, IconSun, IconHeart, IconSpark } from "@/components/Icons";
import { Logo, Toast } from "@/components/ui";
import { useToast } from "@/components/useToast";
import { celebrate } from "@/lib/celebrate";
import { Sheet } from "@/components/Sheet";
import { Carousel, NowCard } from "@/components/Carousel";
import { DailyQuestion } from "@/components/DailyQuestion";
import { LetterComposer, LetterView, PigeonOnTheWay, PigeonWaiting, type Letter } from "@/components/Letters";
import { RequestPanel } from "@/components/RequestPanel";

type Req = { id: string; from_user: string; to_user: string; type: string; custom_text: string | null; status: string; created_at: string };
type Touch = { id: string; from_user: string; to_user: string; kind: string; custom_text: string | null; created_at: string; seen_at: string | null };
type Care = { id: string; by_user: string; for_user: string; description: string; reaction: string | null; date: string };
type Task = { id: string; task: string; is_pet_task: boolean; can_take_over: boolean; last_done_at: string | null };

export default function Nos() {
  const { me, partner, share, pets, refresh } = useApp();
  const today = todayIn(me?.timezone);
  const [mine, setMine] = useState<DailyLog | null>(null);
  const [theirs, setTheirs] = useState<PartnerDaily | null>(null);
  const [herPred, setHerPred] = useState<Prediction | null>(null);
  const [myDay, setMyDay] = useState<DayInfo | null>(null);
  const [lastTouch, setLastTouch] = useState<Touch | null>(null);
  const [unread, setUnread] = useState<Letter[]>([]);
  const [sentPending, setSentPending] = useState<Letter | null>(null);
  const [waitingLetter, setWaitingLetter] = useState(false);
  const [openLetter, setOpenLetter] = useState<Letter | null>(null);
  const [openReqs, setOpenReqs] = useState<Req[]>([]);
  const [cards, setCards] = useState<SuggestionCard[]>([]);
  const [pendingReact, setPendingReact] = useState<Care[]>([]);
  const [petTasks, setPetTasks] = useState<Task[]>([]);
  const [plan, setPlan] = useState<{ id: string; title: string }[]>([]);
  const [deckLeft, setDeckLeft] = useState(0);
  const [catsEating, setCatsEating] = useState(false);
  const [sheet, setSheet] = useState<null | "touch" | "request">(null);
  const toast = useToast();
  const showToast = toast.show;

  const load = useCallback(async () => {
    if (!me) return;
    const db = sb();
    const [m, t, touches, reqs, care, tasks, matches] = await Promise.all([
      myLog(today),
      partner ? partnerLog(today) : Promise.resolve(null),
      db.from("touches").select("*").eq("to_user", me.user_id).order("created_at", { ascending: false }).limit(1),
      db.from("requests").select("*").eq("status", "open").order("created_at", { ascending: false }),
      db.from("care_actions").select("*").eq("for_user", me.user_id).is("reaction", null).order("created_at", { ascending: false }).limit(3),
      db.from("household").select("id, task, is_pet_task, can_take_over, last_done_at").order("created_at").order("task"),
      db.from("outing_matches").select("id, title").eq("week", weekStart(today)),
    ]);
    const [{ data: wk }, { data: sw }] = await Promise.all([
      db.from("outings").select("id").eq("week", weekStart(today)),
      db.from("outing_swipes").select("outing_id"),
    ]);
    const swiped = new Set((sw ?? []).map((x) => x.outing_id));
    setDeckLeft((wk ?? []).filter((x) => !swiped.has(x.id)).length);
    setMine(m);
    setTheirs(t);
    const lt = (touches.data?.[0] as Touch) ?? null;
    setLastTouch(lt && lt.seen_at && Date.now() - new Date(lt.created_at).getTime() < 36 * 3600 * 1000 ? lt : null);
    const [{ data: un }, { data: sent }] = await Promise.all([
      db.from("touches").select("*").eq("to_user", me.user_id).is("seen_at", null).order("created_at"),
      db.from("touches").select("*").eq("from_user", me.user_id).order("created_at", { ascending: false }).limit(1),
    ]);
    setUnread((un as Letter[]) ?? []);
    const last = (sent?.[0] as Letter) ?? null;
    setSentPending(last && !last.seen_at ? last : null);
    setWaitingLetter(!!partner && (!last || Date.now() - new Date(last.created_at).getTime() > 36 * 3600 * 1000));
    setOpenReqs((reqs.data as Req[]) ?? []);
    setPendingReact((care.data as Care[]) ?? []);
    const pts = ((tasks.data as Task[]) ?? []).filter((x) => x.is_pet_task);
    setPetTasks(pts);
    setCatsEating(pts.some((x) => /comida|ra[cç][aã]o/i.test(x.task) && x.last_done_at && Date.now() - new Date(x.last_done_at).getTime() < 20 * 60 * 1000));
    setPlan(matches.data ?? []);

    // ciclo (dela: próprio; dele: só se ela compartilhar)
    let pred: Prediction | null = null;
    if (me.role === "her") {
      const cs = await myCycles();
      pred = predict(cs, me.contraception, me.avg_cycle_length, today);
      setMyDay(dayInfo(cs, me.contraception, me.avg_cycle_length, today, today));
    }
    else if (partner?.contraception) pred = predict(await partnerCycles(), partner.contraception, partner.avg_cycle_length ?? 28, today);
    setHerPred(pred);

    // sugestões: do que EU posso fazer pelo outro (nos dois sentidos)
    if (partner) {
      const [items, reactions, used, cons] = await Promise.all([
        db.from("context_items").select("id, category, title, tags, cost_level, preferred_by"),
        db.from("care_actions").select("context_item_id, reaction").eq("by_user", me.user_id).not("reaction", "is", null).limit(200),
        db.from("suggestions").select("items").eq("for_user", me.user_id).gte("date", weekStart(today)),
        db.from("constraints").select("*").eq("user_id", me.user_id).maybeSingle(),
      ]);
      const usedIds = (used.data ?? []).flatMap((s) => (s.items as SuggestionCard[]).map((c) => c.context_item_id).filter(Boolean)) as string[];
      const partnerPred = me.role === "him" ? pred : null;
      const input = {
        forRole: me.role,
        partnerRole: partner.role,
        partnerName: partner.name,
        partner: t ? { mood: t.mood, moodSimple: t.mood_simple, energy: t.energy, wants: t.wants ?? [], symptoms: t.symptoms ?? [], selfEsteemLow: !!t.self_esteem_low } : null,
        phase: partnerPred?.phase ?? null,
        phaseWeight: partnerPred?.phaseWeight ?? 0,
        items: items.data ?? [],
        tasks: (tasks.data as Task[]) ?? [],
        reactions: reactions.data ?? [],
        usedThisWeek: [],
        constraints: cons.data ?? { monthly_budget: 300, radius_km: 10, free_slots: {} },
        weekday: nowParts(me.timezone).weekday,
      };
      const existing = await db.from("suggestions").select("id, items, inputs_snapshot").eq("for_user", me.user_id).eq("date", today).order("created_at", { ascending: false }).limit(1);
      const snapshot = { partner: input.partner, phase: input.phase };
      const prev = existing.data?.[0];
      if (prev && JSON.stringify(prev.inputs_snapshot) === JSON.stringify(snapshot)) {
        setCards(prev.items as SuggestionCard[]);
      } else {
        const out = suggest({ ...input, usedThisWeek: usedIds });
        setCards(out);
        await db.from("suggestions").insert({ couple_id: me.couple_id, for_user: me.user_id, date: today, items: out, inputs_snapshot: snapshot });
      }
    }
  }, [me, partner, today]);

  useEffect(() => { load(); }, [load]);

  // carinhos e pedidos em tempo real
  useEffect(() => {
    if (!me) return;
    const ch = sb()
      .channel("nos-" + me.user_id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "touches", filter: `to_user=eq.${me.user_id}` }, (payload) => {
        setUnread((u) => [...u, payload.new as Letter]);
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "touches", filter: `from_user=eq.${me.user_id}` }, (payload) => {
        const t = payload.new as Letter;
        if (t.seen_at) {
          setSentPending((p) => {
            if (p && p.id === t.id) { celebrate(null, 14); showToast(`${partner?.name?.split(" ")[0] || "Seu amor"} abriu sua carta`); return null; }
            return p;
          });
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "requests" }, () => load())
      .subscribe();
    return () => { sb().removeChannel(ch); };
  }, [me, load, partner, showToast]);

  async function openNextLetter() {
    const l = unread[0];
    if (!l) return;
    setOpenLetter(l);
    setUnread((u) => u.slice(1));
    await sb().from("touches").update({ seen_at: new Date().toISOString() }).eq("id", l.id);
  }

  if (!me) return null;

  async function togglePause() {
    await sb().from("share_settings").update({ paused_at: share?.paused_at ? null : new Date().toISOString() }).eq("user_id", me!.user_id);
    await refresh();
    toast.show(share?.paused_at ? "Compartilhamento retomado" : "Compartilhamento pausado");
  }
  async function done(r: Req) {
    await sb().from("requests").update({ status: "done", done_at: new Date().toISOString() }).eq("id", r.id);
    api("/api/notify", { kind: "request_done", id: r.id }).catch(() => {});
    load();
  }
  async function didIt(c: SuggestionCard) {
    if (!partner) return;
    const { data } = await sb()
      .from("care_actions")
      .insert({ couple_id: me!.couple_id, by_user: me!.user_id, for_user: partner.user_id, date: today, description: c.title, context_item_id: c.context_item_id ?? null, household_id: c.household_id ?? null })
      .select("id")
      .single();
    if (c.household_id) await sb().from("household").update({ last_done_at: new Date().toISOString(), last_done_by: me!.user_id }).eq("id", c.household_id);
    if (data) api("/api/notify", { kind: "care", id: data.id }).catch(() => {});
    toast.show("Anotado no diário de cuidado");
  }
  async function react(c: Care, reaction: string) {
    await sb().from("care_actions").update({ reaction }).eq("id", c.id);
    setPendingReact((p) => p.filter((x) => x.id !== c.id));
    toast.show("Reação enviada");
  }
  async function petDone(t: Task) {
    if (/comida|ra[cç][aã]o/i.test(t.task)) { setCatsEating(true); setTimeout(() => setCatsEating(false), 20 * 60 * 1000); }
    await sb().from("household").update({ last_done_at: new Date().toISOString(), last_done_by: me!.user_id }).eq("id", t.id);
    setPetTasks((p) => p.map((x) => (x.id === t.id ? { ...x, last_done_at: new Date().toISOString() } : x)));
  }

  async function petHealthDone(petId: string, key: (typeof HEALTH)[number]["key"], every: number) {
    await sb().from("pets").update({ [key]: addDays(today, every) }).eq("id", petId);
    await refresh();
    toast.show("Anotado. Próxima já agendada");
  }

  const myMood = mine?.mood ?? null;
  const theirMood = moodValue(theirs);
  const toMe = openReqs.filter((r) => r.to_user === me.user_id);
  const fromMe = openReqs.filter((r) => r.from_user === me.user_id);
  const doneToday = (t: Task) => !!t.last_done_at && todayIn(me.timezone, new Date(t.last_done_at)) === today;
  const petAlerts = pets.flatMap((p) =>
    HEALTH.filter((h) => p[h.key] && p[h.key]! <= addDays(today, 7)).map((h) => ({ pet: p, h, date: p[h.key]! })),
  );
  const who = partner?.name?.split(" ")[0] || "seu amor";
  const ela = partner?.role === "her" ? "ela" : "ele";
  const partnerHard = theirMood != null && theirMood <= 2;
  const recentTouch = lastTouch;
  const partnerStatus = !partner ? "ainda não entrou" : partner.is_paused ? "compartilhamento pausado" : theirs?.mood ? MOOD_LABEL[theirs.mood] : theirs?.mood_simple ? MOOD_SIMPLE_LABEL[theirs.mood_simple] : "sem check-in";
  const wantWord = (w: string) => (w === "casa" ? "ficar em casa" : w === "espaco" ? "espaço" : w);
  const herDay = me.role === "her" ? myDay : null;
  const partnerPhase = me.role === "him" && herPred ? PHASES[herPred.phase].label : null;

  const now: React.ReactNode[] = [
    waitingLetter && partner && (
      <NowCard key="waiting" bg="var(--peach)" icon={<IconMail size={18} />} kicker="pombo-correio" title={`${who} está esperando uma carta sua`} testid="waiting-letter">
        <button className="btn w-full" onClick={() => setSheet("touch")}>Escrever carta</button>
      </NowCard>
    ),
    ...toMe.map((r) => (
      <NowCard key={"r" + r.id} bg="var(--sky)" icon={<IconGift size={18} />} kicker={r.type === "espaco" ? "aviso" : `pedido de ${who}`} title={r.type === "espaco" ? `Hoje ${ela} pediu espaço` : requestLabel(r.type, partner?.role ?? "her", r.custom_text)} testid="open-request">
        <button className="btn w-full" onClick={(e) => { celebrate(e); done(r); }} data-testid="request-done"><IconCheck size={20} /> {r.type === "espaco" ? "Entendido" : "Feito"}</button>
      </NowCard>
    )),
    ...pendingReact.map((c) => (
      <NowCard key={"c" + c.id} bg="var(--peach)" icon={<IconHeart size={18} />} kicker={`${who} fez por você`} title={c.description}>
        <div className="grid grid-cols-3 gap-2">
          {REACTIONS.map((r) => <button key={r.id} className="min-h-[44px] rounded-2xl bg-[var(--card)] px-2 text-sm font-bold" onClick={(e) => { if (r.id !== "next_time") celebrate(e, 8); react(c, r.id); }}>{r.label}</button>)}
        </div>
      </NowCard>
    )),
    recentTouch && (
      <NowCard key="touch" bg="var(--blush)" icon={<IconMail size={18} />} kicker={`carta de ${who}`} title={touchLabel(recentTouch.kind, recentTouch.custom_text)} testid="last-touch">
        <button className="btn w-full" onClick={() => setOpenLetter(recentTouch as Letter)}>Reler</button>
      </NowCard>
    ),
    herDay && (
      <NowCard key="guide" bg="var(--mint)" icon={<IconSun size={18} />} kicker={`seu ciclo · dia ${herDay.day}`} title={herDay.stage} testid="day-guide-card">
        <p className="mb-3 line-clamp-2 text-sm opacity-80">{guideFor(herDay.phase, herDay.stage).headline}</p>
        <Link href="/hoje" className="btn w-full">Ver meu dia</Link>
      </NowCard>
    ),
    partnerHard && partner && (
      <NowCard key="tip" bg="var(--lavender)" icon={<IconSpark size={18} />} kicker={`${who} hoje`} title={theirs?.self_esteem_low ? PARTNER_TIP.self_esteem : partner.role === "her" ? PARTNER_TIP.sad : PARTNER_TIP.him_low} />
    ),
    ...cards.map((c, k) => (
      <NowCard key={"s" + k} bg={["var(--butter)", "var(--mint)", "var(--peach)"][k % 3]} icon={<IconSpark size={18} />} kicker={`ideia pra ${who} · ${c.slot === "casa" ? "em casa" : c.slot === "gesto" ? "gesto" : "fora"}`} title={c.title} testid="suggestion">
        {c.why && <p className="mb-3 line-clamp-1 text-sm opacity-70">{c.why}</p>}
        <button className="btn w-full" onClick={(e) => { celebrate(e); didIt(c); }}>Fiz isso</button>
      </NowCard>
    )),
    ...petAlerts.map(({ pet, h, date }) => (
      <NowCard key={"p" + pet.id + h.key} bg="var(--blush)" icon={<IconPaw size={18} />} kicker={pet.name} title={`${h.label} ${date < today ? "atrasado" : date === today ? "hoje" : "em " + fmtDay(date)}`}>
        <button className="btn w-full" onClick={(e) => { celebrate(e, 8); petHealthDone(pet.id, h.key, h.every); }}>Fiz hoje</button>
      </NowCard>
    )),
    <DailyQuestion key="q" />,
    (deckLeft > 0 || plan.length > 0) && (
      <NowCard key="roles" bg="var(--lavender)" icon={<IconCards size={18} />} kicker="rolês da semana" title={plan.length ? `Deu match: ${plan.map((p) => p.title).join(", ")}` : `${deckLeft} ${deckLeft === 1 ? "carta esperando" : "cartas esperando"} você`}>
        <Link href="/roles" className="btn w-full">{deckLeft ? "Jogar" : "Ver"}</Link>
      </NowCard>
    ),
    ...fromMe.slice(0, 2).map((r) => (
      <NowCard key={"f" + r.id} bg="var(--chip)" icon={<IconGift size={18} />} kicker="você pediu" title={requestLabel(r.type, me.role, r.custom_text)}>
        <p className="text-sm opacity-60">esperando {who}</p>
      </NowCard>
    )),
  ].filter(Boolean);

  return (
    <main className="flex flex-col gap-6 px-6">
      <header className="safe-top flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <div>
            <h1 className="text-[26px] font-extrabold leading-none tracking-tight">Nós</h1>
            <p className="text-xs text-[var(--muted)]">{fmtDay(today, { weekday: "long", day: "numeric", month: "short" })}</p>
          </div>
        </div>
        <button onClick={togglePause} className={`grid h-11 w-11 place-items-center rounded-full ${share?.paused_at ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--chip)]"}`} data-testid="pause-toggle" aria-pressed={!!share?.paused_at} aria-label={share?.paused_at ? "Retomar compartilhamento" : "Pausar compartilhamento"}>
          {share?.paused_at ? <IconPlay size={22} /> : <IconPause size={22} />}
        </button>
      </header>
      {share?.paused_at && <p className="-mt-3 self-center rounded-full bg-[var(--chip)] px-4 py-1.5 text-xs font-semibold">compartilhamento pausado</p>}

      {/* a sala: os dois e os gatos */}
      <section className={`relative rounded-[32px] px-5 pb-3 ${unread.length || sentPending ? "pt-12" : "pt-6"}`} style={{ background: "linear-gradient(180deg, var(--card) 0%, var(--mint) 100%)", boxShadow: "var(--shadow)" }}>
        {unread.length > 0 && <PigeonWaiting key={unread[0].id} count={unread.length} onOpen={openNextLetter} />}
        {sentPending && unread.length === 0 && <PigeonOnTheWay name={who} />}
        <div className="grid grid-cols-2 text-center">
          <Link href="/checkin" className="relative flex flex-col items-center gap-1.5" data-testid="my-face" aria-label="Fazer check-in">
            {myMood ? <Face mood={myMood} size={92} /> : <EmptyFace size={92} />}
            {!myMood && <span className="absolute right-[22%] top-0 grid h-7 w-7 place-items-center rounded-full bg-[var(--accent)] text-lg font-black text-[var(--accent-ink)]">+</span>}
            <span className="text-sm font-bold">Você</span>
          </Link>
          <div className="flex flex-col items-center gap-1.5" data-testid="partner-face">
            {partner && theirMood ? <Face mood={theirMood} size={92} /> : <EmptyFace size={92} />}
            <span className="text-sm font-bold">{who}</span>
            <span className="sr-only">{partnerStatus}</span>
            <span className="-mt-1 text-xs text-[var(--muted)]" aria-hidden>{partner?.is_paused ? "pausado" : !theirMood ? partnerStatus : ""}</span>
          </div>
        </div>
        {(theirs?.wants?.length || partnerPhase) ? (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {theirs?.wants?.map((w) => <span key={w} className="rounded-full bg-[var(--card)] px-3 py-1 text-xs font-bold">quer {wantWord(w)}</span>)}
            {partnerPhase && <span className="rounded-full bg-[var(--card)] px-3 py-1 text-xs font-semibold opacity-70" data-testid="phase">{partnerPhase.toLowerCase()}</span>}
          </div>
        ) : null}
        <div className="-mx-2 mt-1"><Cats mood={catMoodFor(myMood, theirMood)} names={[pets[0]?.name, pets[1]?.name]} eating={catsEating} /></div>
      </section>

      {/* atalhos */}
      <nav className="grid grid-cols-4" aria-label="Atalhos">
        <button className="round-btn" onClick={() => setSheet("touch")} data-testid="dock-touch"><span style={{ background: "var(--peach)" }}><IconMail size={28} /></span><span>Carta</span></button>
        <button className="round-btn" onClick={() => setSheet("request")} data-testid="dock-request"><span style={{ background: "var(--sky)" }}><IconGift size={28} /></span><span>Pedir</span></button>
        <Link className="round-btn" href="/cofre" data-testid="open-vault"><span style={{ background: "var(--lavender)" }}><IconVault size={28} /></span><span>Cofre</span></Link>
        <Link className="round-btn relative" href="/roles"><span style={{ background: "var(--butter)" }}><IconCards size={28} /></span><span>Rolês</span>{deckLeft > 0 && <b className="absolute right-[14%] top-0 grid h-6 min-w-6 place-items-center rounded-full bg-[var(--accent)] px-1.5 text-xs text-[var(--accent-ink)]">{deckLeft}</b>}</Link>
      </nav>

      {/* agora */}
      <section>
        <h2 className="mb-3 text-xl font-extrabold tracking-tight">Agora</h2>
        <Carousel testid="now">{now}</Carousel>
      </section>

      {/* gatos: 1 toque */}
      {petTasks.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-extrabold tracking-tight">Os gatos hoje</h2>
          <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6">
            {petTasks.map((t) => (
              <button key={t.id} onClick={(e) => { if (!doneToday(t)) celebrate(e, 6); petDone(t); }} aria-pressed={doneToday(t)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition-colors ${doneToday(t) ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--card)] shadow-[var(--shadow)]"}`}>
                {doneToday(t) ? <IconCheck size={18} /> : <IconPaw size={18} />} {t.task}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="flex justify-center gap-6 pb-2 text-sm font-semibold text-[var(--muted)]">
        <Link href="/cuidado" className="flex items-center gap-1.5"><IconBook2 size={18} /> Diário</Link>
        <Link href="/retrospectiva" className="flex items-center gap-1.5"><IconChart size={18} /> Mês</Link>
      </div>

      {openLetter && (
        <LetterView letter={openLetter} fromName={who} onClose={() => setOpenLetter(null)} onReply={() => { setOpenLetter(null); setSheet("touch"); }} />
      )}

      <Sheet open={sheet === "touch"} onClose={() => setSheet(null)} title={`Carta pra ${who}`}>
        <div className="max-h-[72dvh] overflow-y-auto pb-1">
          <LetterComposer phase={herPred?.phase ?? null} partnerMood={theirs ? { mood: theirs.mood, moodSimple: theirs.mood_simple, wants: theirs.wants, selfEsteemLow: theirs.self_esteem_low } : null} onDone={(m) => { toast.show(m); setSheet(null); load(); }} />
        </div>
      </Sheet>
      <Sheet open={sheet === "request"} onClose={() => setSheet(null)} title={`Pedir pra ${who}`}>
        <div className="max-h-[68dvh] overflow-y-auto pb-1">
          <RequestPanel onSent={(m) => { toast.show(m); setSheet(null); load(); }} />
        </div>
      </Sheet>
      <Toast text={toast.text} />
    </main>
  );
}
