"use client";
// The home page's main button: start a new file, or continue the one already on this phone.
import Link from "next/link";
import { useLoanFile } from "@/lib/useLoanFile";

type Props = { startLabel: string; continueLabel: string };

export default function HomeStart({ startLabel, continueLabel }: Props) {
  const { file } = useLoanFile();
  const started = file !== null && Object.keys(file.answers).length > 0;

  return (
    <Link
      href={started ? "/file" : "/start"}
      className="flex min-h-14 w-full items-center justify-center rounded-xl bg-brand px-6 py-4 text-lg font-semibold text-white"
    >
      {started ? continueLabel : startLabel}
    </Link>
  );
}
