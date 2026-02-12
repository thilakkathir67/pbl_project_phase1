"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../lib/api";
import { clearToken, getToken } from "../lib/auth";
import { Button, Card, Divider } from "./ui";
import { useRouter } from "next/navigation";
import { Copy, Check } from "lucide-react";

type Analytics = {
  participants: { id: string; name: string; email: string; score: number; submittedAt: string }[];
  averageScore: number;
  questionStats: { index: number; type: string; correctRate: number | null }[];
};

type MyTest = {
  _id: string;
  name: string;
  slug: string;
  createdAt: string;
  durationMinutes: number;
  totalMarks: number;
  questionType: "MCQ" | "SENTENCE" | "MIXED";
};

export function DashboardClient() {
  const [tests, setTests] = useState<MyTest[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  const [loadingTests, setLoadingTests] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    if (!token) router.push("/login");
    else loadMyTests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadMyTests() {
    const token = getToken();
    if (!token) return;

    setLoadingTests(true);
    try {
      const data = await api<{ ok: true; tests: MyTest[] }>("/api/tests/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTests(data.tests);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoadingTests(false);
    }
  }

  async function fetchAnalytics(slug: string) {
    const token = getToken();
    if (!token) return router.push("/login");

    setSelectedSlug(slug);
    setAnalytics(null);
    setLoadingAnalytics(true);

    try {
      const data = await api<{ ok: true; analytics: Analytics }>(`/api/tests/${slug}/analytics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAnalytics(data.analytics);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoadingAnalytics(false);
    }
  }

  async function copyLink(slug: string) {
    const link = `${window.location.origin}/t/${slug}`;
    await navigator.clipboard.writeText(link);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 1200);
  }

  function logout() {
    clearToken();
    router.push("/");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* LEFT */}
      <div className="lg:col-span-2">
        <Card>
          <div className="text-lg font-semibold">Creator Dashboard</div>
          <div className="mt-2 text-sm text-white/60">
            Your test history + analytics (only tests you created).
          </div>

          <Divider />

          <div className="flex flex-wrap gap-2">
            <Link href="/create">
              <Button>Create New Test</Button>
            </Link>
            <Button variant="ghost" onClick={logout}>
              Logout
            </Button>
          </div>

          <Divider />

          <div className="text-sm font-semibold">My Tests</div>

          {loadingTests ? (
            <div className="mt-3 text-sm text-white/60">Loading tests...</div>
          ) : tests.length === 0 ? (
            <div className="mt-3 text-sm text-white/60">
              No tests created yet.{" "}
              <Link href="/create" className="text-neon-500 hover:underline">
                Create one
              </Link>
              .
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {tests.map((t) => (
                <div
                  key={t.slug}
                  className="rounded-3xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="mt-1 text-xs text-white/60">
                    /t/{t.slug} • {t.questionType} • {t.durationMinutes} mins • {t.totalMarks} marks
                  </div>
                  <div className="mt-1 text-xs text-white/40">
                    Created: {new Date(t.createdAt).toLocaleString()}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button onClick={() => fetchAnalytics(t.slug)} disabled={loadingAnalytics && selectedSlug === t.slug}>
                      {loadingAnalytics && selectedSlug === t.slug ? "Loading..." : "View Analytics"}
                    </Button>

                    <Button variant="ghost" onClick={() => copyLink(t.slug)}>
                      {copiedSlug === t.slug ? <Check size={16} /> : <Copy size={16} />} Copy Link
                    </Button>

                    <Link href={`/t/${t.slug}`}>
                      <Button variant="ghost">Open Test</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* RIGHT */}
      <div className="lg:col-span-3">
        <Card>
          <div className="text-lg font-semibold">Analytics</div>
          <div className="mt-2 text-sm text-white/60">
            Participant scores + question-wise correctness (MCQ only).
          </div>

          <Divider />

          {!selectedSlug ? (
            <div className="text-white/60">Select a test from left to view analytics.</div>
          ) : loadingAnalytics ? (
            <div className="text-white/60">Loading analytics for {selectedSlug}...</div>
          ) : !analytics ? (
            <div className="text-white/60">No analytics loaded.</div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-sm text-white/60">Average score</div>
                <div className="mt-1 text-3xl font-semibold text-neon-500">
                  {analytics.averageScore.toFixed(2)}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-sm font-semibold">Participants</div>
                <div className="mt-3 overflow-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-white/60">
                      <tr>
                        <th className="py-2 pr-4">Name</th>
                        <th className="py-2 pr-4">Email</th>
                        <th className="py-2 pr-4">Score</th>
                        <th className="py-2 pr-4">Submitted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.participants.map((p) => (
                        <tr key={p.id} className="border-t border-white/10">
                          <td className="py-2 pr-4">{p.name}</td>
                          <td className="py-2 pr-4 text-white/70">{p.email || "-"}</td>
                          <td className="py-2 pr-4 font-semibold">{p.score}</td>
                          <td className="py-2 pr-4 text-white/70">
                            {p.submittedAt ? new Date(p.submittedAt).toLocaleString() : "-"}
                          </td>
                        </tr>
                      ))}
                      {analytics.participants.length === 0 && (
                        <tr>
                          <td className="py-3 text-white/60" colSpan={4}>
                            No submissions yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-sm font-semibold">Question-wise analysis</div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {analytics.questionStats.map((q) => (
                    <div key={q.index} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="text-xs text-white/60">
                        Q{q.index + 1} • {q.type}
                      </div>
                      <div className="mt-1 text-sm">
                        {q.correctRate === null ? (
                          <span className="text-white/60">Manual evaluation required</span>
                        ) : (
                          <span className="text-neon-500 font-semibold">
                            {(q.correctRate * 100).toFixed(0)}% correct
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
