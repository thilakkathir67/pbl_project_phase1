"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { Button, Card, Divider, Input, Label, Textarea } from "./ui";

import { useRouter } from "next/navigation";

type PublicQuestion = {
  type: "MCQ" | "SENTENCE";
  prompt: string;
  options: string[];
  marks: number;
  source: "MANUAL" | "AI";
};

type TestPublic = {
  id: string;
  slug: string;
  name: string;
  description: string;
  durationMinutes: number;
  totalMarks: number;
  questionType: "MCQ" | "SENTENCE" | "MIXED";
  questions: PublicQuestion[];
};

export function TestClient({ slug }: { slug: string }) {
  const [test, setTest] = useState<TestPublic | null>(null);
  const [loading, setLoading] = useState(true);

  const [participantName, setParticipantName] = useState("");
  const [participantEmail, setParticipantEmail] = useState("");

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<any[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api<{ ok: true; test: TestPublic }>(`/api/tests/${slug}`);
        if (!mounted) return;
        setTest(data.test);
        setAnswers(
          data.test.questions.map((q, idx) => ({
            questionIndex: idx,
            mcqIndex: null,
            sentenceText: "",
          }))
        );
        setSecondsLeft(data.test.durationMinutes * 60);
      } catch (e: any) {
        alert(e.message);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!attemptId) return;
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      submit(true);
      return;
    }
    const t = setInterval(() => setSecondsLeft((s) => (s === null ? null : s - 1)), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, secondsLeft]);

  const timeLabel = useMemo(() => {
    if (secondsLeft === null) return "--:--";
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, [secondsLeft]);

  async function start() {
    if (!participantName.trim()) return alert("Enter your name");
    try {
      const data = await api<{ ok: true; attemptId: string }>(`/api/attempts/${slug}/start`, {
        method: "POST",
        body: JSON.stringify({ participantName, participantEmail }),
      });
      setAttemptId(data.attemptId);
    } catch (e: any) {
      alert(e.message);
    }
  }

  function setMcq(qIndex: number, mcqIndex: number) {
    setAnswers((prev) => prev.map((a) => (a.questionIndex === qIndex ? { ...a, mcqIndex } : a)));
  }

  function setSentence(qIndex: number, sentenceText: string) {
    setAnswers((prev) => prev.map((a) => (a.questionIndex === qIndex ? { ...a, sentenceText } : a)));
  }

  async function submit(auto = false) {
    if (!attemptId) return;
    try {
      const data = await api<{ ok: true; score: number; totalMarks: number }>(`/api/attempts/${attemptId}/submit`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      router.push(`/result/${attemptId}?score=${data.score}&total=${data.totalMarks}&auto=${auto ? "1" : "0"}`);
    } catch (e: any) {
      alert(e.message);
    }
  }

  if (loading) return <div className="text-white/60">Loading test...</div>;
  if (!test) return <div className="text-white/60">Test not found.</div>;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-xs text-white/60">Test</div>
            <div className="text-2xl font-semibold tracking-tight">{test.name}</div>
            <div className="mt-2 text-sm text-white/65">{test.description}</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <div className="text-xs text-white/60">Time left</div>
            <div className="text-lg font-semibold text-neon-500">{timeLabel}</div>
          </div>
        </div>

        {!attemptId ? (
          <>
            <Divider />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Your name</Label>
                <div className="mt-2">
                  <Input value={participantName} onChange={(e) => setParticipantName(e.target.value)} placeholder="e.g., Thilak" />
                </div>
              </div>
              <div>
                <Label>Email (optional)</Label>
                <div className="mt-2">
                  <Input value={participantEmail} onChange={(e) => setParticipantEmail(e.target.value)} placeholder="e.g., you@gmail.com" />
                </div>
              </div>
            </div>
            <div className="mt-5">
              <Button onClick={start}>Start Test</Button>
            </div>
          </>
        ) : (
          <>
            <Divider />
            <div className="space-y-5">
              {test.questions.map((q, idx) => (
                <div key={idx} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-white/60">
                      Q{idx + 1} • {q.type} • {q.marks} marks
                    </div>
                  </div>
                  <div className="mt-2 text-base font-medium">{q.prompt}</div>

                  {q.type === "MCQ" ? (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oi) => (
                        <button
                          key={oi}
                          onClick={() => setMcq(idx, oi)}
                          className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                            answers[idx]?.mcqIndex === oi
                              ? "border-neon-500/60 bg-neon-500/10"
                              : "border-white/10 bg-white/5 hover:bg-white/10"
                          }`}
                        >
                          <div className="text-white/80">{opt}</div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3">
                      <Textarea
                        value={answers[idx]?.sentenceText || ""}
                        onChange={(e) => setSentence(idx, e.target.value)}
                        rows={4}
                        placeholder="Write your answer..."
                      />
                    </div>
                  )}
                </div>
              ))}

              <div className="flex justify-end">
                <Button onClick={() => submit(false)}>Submit</Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
