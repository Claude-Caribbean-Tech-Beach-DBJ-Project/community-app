"use client";
// "Ask the coach about this": opens the coach with a question ready (in memory only; nothing is sent until Send).
import { useRouter } from "next/navigation";
import { setCoachDraft } from "@/lib/useLoanFile";
import { ChatIcon } from "./icons";

type Props = { question: string; label: string; className?: string };

export default function AskCoach({ question, label, className = "" }: Props) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        setCoachDraft(question);
        router.push("/coach");
      }}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-brand/10 px-4 text-sm font-semibold text-brand active:bg-brand/20 ${className}`}
    >
      <ChatIcon size={18} />
      {label}
    </button>
  );
}
