"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, Button } from "./ui";

import { CheckCircle2 } from "lucide-react";

export function ResultClient({ attemptId }: { attemptId: string }) {
  const params = useSearchParams();
  const score = params.get("score") || "0";
  const total = params.get("total") || "0";
  const auto = params.get("auto") === "1";

  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-neon-500/10 p-3 text-neon-500">
          <CheckCircle2 size={20} />
        </div>
        <div>
          <div className="text-lg font-semibold">Submitted</div>
          <div className="text-sm text-white/60">
            {auto ? "Auto-submitted due to time completion." : "Your responses have been recorded."}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
        <div className="text-sm text-white/60">Attempt ID</div>
        <div className="mt-1 font-mono text-sm">{attemptId}</div>

        <div className="mt-4 text-sm text-white/60">Score</div>
        <div className="mt-1 text-3xl font-semibold text-neon-500">
          {score} <span className="text-white/40 text-lg">/ {total}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="w-full sm:w-auto">
          <Button variant="ghost" className="w-full">Back Home</Button>
        </Link>
        <Link href="/join" className="w-full sm:w-auto">
          <Button className="w-full">Join Another Test</Button>
        </Link>
      </div>
    </Card>
  );
}
