"use client";
import { useCallback, useEffect, useState } from "react";
import { sb } from "@/lib/supabase";
import { useApp } from "@/lib/app-context";
import { todayIn } from "@/lib/dates";
import { IconQuestion } from "./Icons";

type Q = { id: number; text: string; options: string[] };

/** Pergunta do dia (cartão): a resposta do outro só aparece depois que você responde (garantido no RLS). */
export function DailyQuestion() {
  const { me, partner } = useApp();
  const today = todayIn(me?.timezone);
  const [q, setQ] = useState<Q | null>(null);
  const [answers, setAnswers] = useState<{ user_id: string; option: string }[]>([]);

  const load = useCallback(async () => {
    const { count } = await sb().from("daily_questions").select("id", { count: "exact", head: true });
    if (!count) return;
    const dayNum = Math.floor(new Date(today + "T12:00:00Z").getTime() / 86400000);
    const { data } = await sb().from("daily_questions").select("*").order("id").range(dayNum % count, dayNum % count);
    setQ((data?.[0] as Q) ?? null);
    const a = await sb().from("question_answers").select("user_id, option").eq("date", today);
    setAnswers(a.data ?? []);
  }, [today]);
  useEffect(() => { load(); }, [load]);
  if (!me || !q) return null;

  const mine = answers.find((a) => a.user_id === me.user_id);
  const theirs = answers.find((a) => a.user_id !== me.user_id);
  const who = partner?.name?.split(" ")[0] || "Seu amor";
  async function answer(option: string) {
    await sb().from("question_answers").insert({ question_id: q!.id, couple_id: me!.couple_id, user_id: me!.user_id, date: today, option });
    load();
  }
  return (
    <div className="flex h-full min-h-[184px] flex-col rounded-[28px] p-5" style={{ background: "var(--butter)" }} data-testid="daily-question">
      <div className="flex items-center gap-2 opacity-70"><IconQuestion size={18} /><span className="text-xs font-bold uppercase tracking-wider">Pergunta do dia</span></div>
      <p className="mt-2 text-[20px] font-extrabold leading-tight tracking-tight">{q.text}</p>
      {!mine ? (
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {q.options.map((o) => <button key={o} className="chip min-h-[40px] bg-[var(--card)] text-sm" onClick={() => answer(o)}>{o}</button>)}
        </div>
      ) : (
        <div className="mt-auto grid grid-cols-2 gap-2 pt-4 text-center">
          <div className="rounded-2xl bg-[var(--card)] p-3"><p className="text-xs opacity-60">você</p><p className="font-bold">{mine.option}</p></div>
          <div className="rounded-2xl bg-[var(--card)] p-3"><p className="text-xs opacity-60">{who}</p><p className="font-bold">{theirs ? theirs.option : "…"}</p></div>
        </div>
      )}
    </div>
  );
}
