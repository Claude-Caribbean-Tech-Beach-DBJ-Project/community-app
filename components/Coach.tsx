"use client";
// The AI coach chat. The chat lives only in this page's memory: it is never saved.
// Sends the server ids only about the owner (answers, checklist, proof, lessons), never photos.
import { useRef, useState } from "react";
import type { SiteContent } from "@/lib/content";
import { COACH_LIMITS, COACH_SIGNAL, type ChatMessage, type CoachProfile } from "@/lib/coach";
import { fill } from "@/lib/readiness";
import { coachTotals, hasMoneyPicture } from "@/lib/financials";
import { takeCoachDraft, useLoanFile } from "@/lib/useLoanFile";

type Props = { words: SiteContent["coach"]; dbj: { phone: string; website: string } };

type Shown = ChatMessage & { notice?: "resting" | "declined" | "limit" };

export default function Coach({ words, dbj }: Props) {
  const { file, proofs } = useLoanFile();
  const [messages, setMessages] = useState<Shown[]>([]);
  // A question from an "Ask the coach about this" button, if any (read once; never sent until Send).
  const [prefilled] = useState(() => (typeof window === "undefined" ? "" : takeCoachDraft()));
  const [draft, setDraft] = useState(prefilled);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const asked = messages.filter((m) => m.role === "user").length;
  const atLimit = asked >= COACH_LIMITS.userMessages || messages.some((m) => m.notice === "limit");

  function profile(): CoachProfile {
    return {
      answers: file?.answers ?? {},
      items: file?.items ?? {},
      documented: [...new Set(proofs.map((p) => p.itemId))],
      lessons: file?.lessons ?? [],
      option: file?.option,
      money:
        file?.financials && hasMoneyPicture(file.financials)
          ? coachTotals(file.financials, new Date().getMonth())
          : undefined,
    };
  }

  async function send(text: string) {
    const question = text.trim().slice(0, COACH_LIMITS.messageChars);
    if (!question || busy || atLimit) return;
    // Only finished replies go back to the server (notices are for the screen only).
    const history: ChatMessage[] = [...messages.filter((m) => !m.notice), { role: "user", content: question }];
    setMessages((m) => [...m, { role: "user", content: question }, { role: "assistant", content: "" }]);
    setDraft("");
    setBusy(true);

    const update = (content: string, notice?: Shown["notice"]) =>
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", content, notice }]);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history, profile: profile() }),
      });
      if (!res.body) throw new Error("no body");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        update(text.split("\u0000")[0]);
        endRef.current?.scrollIntoView({ block: "end" });
      }
      const reply = text.split("\u0000")[0].trim();
      const notice = text.includes(COACH_SIGNAL.limit)
        ? "limit"
        : text.includes(COACH_SIGNAL.declined)
          ? "declined"
          : text.includes(COACH_SIGNAL.resting) || !res.ok || !reply
            ? "resting"
            : undefined;
      update(reply, notice);
    } catch {
      update("", "resting");
    } finally {
      setBusy(false);
      endRef.current?.scrollIntoView({ block: "end" });
    }
  }

  const noticeText = { resting: words.resting, declined: words.declined, limit: words.limit_reached };

  return (
    <div className="mt-4 flex flex-1 flex-col">
      <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed">
        <span className="font-semibold">{words.label}</span> {words.privacy}
      </p>

      {prefilled && messages.length === 0 && (
        <p className="mt-4 rounded-xl bg-brand/10 px-4 py-3 text-sm font-semibold text-brand">{words.draft_ready}</p>
      )}

      {messages.length === 0 && !prefilled && (
        <div className="mt-6 flex flex-col gap-2">
          {words.starters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void send(s)}
              className="min-h-12 rounded-xl border-2 border-black/15 bg-white px-4 py-3 text-left font-medium active:border-brand"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-6 flex flex-col gap-3" aria-live="polite">
        {messages.map((m, i) => (
          <li
            key={i}
            className={
              m.role === "user"
                ? "ml-8 self-end rounded-2xl rounded-br-sm bg-brand px-4 py-3 text-white"
                : "mr-4 rounded-2xl rounded-bl-sm bg-white px-4 py-3 ring-1 ring-black/10"
            }
          >
            {m.content && <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>}
            {m.role === "assistant" && !m.content && !m.notice && busy && (
              <p className="text-muted">{words.thinking}</p>
            )}
            {m.notice && (
              <p className={`leading-relaxed ${m.content ? "mt-2 text-sm text-muted" : ""}`}>
                {noticeText[m.notice]}
                <br />
                <span className="text-sm">{fill(words.dbj_line, dbj)}</span>
              </p>
            )}
          </li>
        ))}
      </ul>
      <div ref={endRef} />

      <form
        className="sticky bottom-20 mt-6 flex gap-2 bg-background py-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft);
        }}
      >
        <label className="sr-only" htmlFor="coach-input">
          {words.placeholder}
        </label>
        <textarea
          id="coach-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={COACH_LIMITS.messageChars}
          rows={3}
          placeholder={words.placeholder}
          disabled={busy || atLimit}
          className="min-h-12 flex-1 resize-none rounded-xl border-2 border-black/15 bg-white px-3 py-2 text-base disabled:opacity-50"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(draft);
            }
          }}
        />
        <button
          type="submit"
          disabled={busy || atLimit || !draft.trim()}
          className="min-h-12 rounded-xl bg-brand px-5 font-semibold text-white disabled:opacity-40"
        >
          {words.send}
        </button>
      </form>

      <div className="flex items-center justify-between gap-3 text-sm text-muted">
        <span>{words.not_saved}</span>
        {messages.length > 0 && !busy && (
          <button type="button" onClick={() => setMessages([])} className="min-h-11 font-semibold text-brand underline">
            {words.start_over}
          </button>
        )}
      </div>
    </div>
  );
}
