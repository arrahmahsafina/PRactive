import { CheckCircle2, CheckSquare, Edit3, FileText, Sparkles, Square, UserCheck } from 'lucide-react';
import { BookingSession, MentorProfile } from '../types';
import { MentorAvatar } from './MentorAvatar';

interface SessionSummaryWorkspaceProps {
  sessions: BookingSession[];
  mentorsMap: Record<string, MentorProfile>;
  onOpenSummary: (session: BookingSession) => void;
  onReceivePractitionerSummary: (session: BookingSession) => void;
  onToggleActionItem: (sessionId: string, actionId: string) => void;
  onMarkCompletedAndSummarize: (session: BookingSession) => void;
  onExploreMentors: () => void;
}

export function SessionSummaryWorkspace({
  sessions,
  mentorsMap,
  onOpenSummary,
  onReceivePractitionerSummary,
  onToggleActionItem,
  onMarkCompletedAndSummarize,
  onExploreMentors,
}: SessionSummaryWorkspaceProps) {
  const completedSessions = sessions.filter((s) => s.status === 'completed');
  const upcomingSessions = sessions.filter((s) => s.status === 'upcoming');

  const withSummary = completedSessions.filter((s) => s.summary);
  const awaitingSummary = completedSessions.filter((s) => !s.summary);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 rounded-2xl bg-[#3B1C5A] p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold text-[#E6B44C]">Rangkuman dari Praktisi</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#E6B44C]">
            Session Summary
          </h1>
          <p className="mt-1.5 text-sm text-[#F6F1E8]/90 max-w-2xl">
            Setiap sesi yang selesai menerima rangkuman poin arahan, rekomendasi strategi PR, dan action items tindak lanjut langsung dari praktisi—siap dibuka kembali, dilengkapi catatan Anda, dan dipantau progresnya kapan saja.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-lg bg-[#F6F1E8]/10 px-3.5 py-2 text-xs text-[#F6F1E8] tabular-nums">
            <span className="font-bold text-[#E6B44C]">{withSummary.length}</span> rangkuman tersedia
          </div>
          <button
            type="button"
            onClick={onExploreMentors}
            className="rounded-lg bg-[#E6B44C] px-4 py-2.5 text-xs font-semibold text-[#3B1C5A] hover:bg-[#edc062] transition-colors whitespace-nowrap shrink-0"
          >
            Booking Sesi Baru
          </button>
        </div>
      </div>

      {/* Completed Sessions Awaiting Summary */}
      {awaitingSummary.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#1E102E]">
              Sesi Selesai — Menunggu Rangkuman Praktisi ({awaitingSummary.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {awaitingSummary.map((session) => {
              const mentor = mentorsMap[session.mentorId];
              if (!mentor) return null;
              return (
                <article
                  key={session.id}
                  className="flex flex-col justify-between rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-5"
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <MentorAvatar mentor={mentor} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#3B1C5A]">{mentor.track}</span>
                          <span className="font-mono text-[11px] text-[#5A4B6C] tabular-nums">
                            {session.date}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold text-[#1E102E]">
                          {session.topic}
                        </h3>
                        <p className="text-xs text-[#5A4B6C]">
                          {mentor.name} — {mentor.organization}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#423552] line-clamp-2">
                      Brief Anda: {session.brief}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#3B1C5A]/10 pt-3.5 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSummary(session)}
                      className="rounded-lg border border-[#3B1C5A]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#3B1C5A] hover:bg-[#C6B7E2]/30 transition-colors"
                    >
                      Catat Manual
                    </button>
                    <button
                      type="button"
                      onClick={() => onReceivePractitionerSummary(session)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B1C5A] px-4 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Terima Rangkuman Praktisi
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Saved Session Summaries */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1E102E]">
          Arsip Session Summary ({withSummary.length})
        </h2>

        {withSummary.length === 0 ? (
          <div className="rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-8 text-center">
            <FileText className="mx-auto h-8 w-8 text-[#3B1C5A]/60" aria-hidden="true" />
            <p className="mt-2 font-display text-base font-semibold text-[#1E102E]">
              Belum ada Session Summary tersimpan
            </p>
            <p className="mt-1 text-xs text-[#5A4B6C]">
              Klik &ldquo;Terima Rangkuman Praktisi&rdquo; pada sesi selesai di atas untuk menampilkan arahan dari praktisi.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {withSummary.map((session) => {
              const mentor = mentorsMap[session.mentorId];
              if (!mentor || !session.summary) return null;

              const doneCount = session.summary.actionItems.filter((a) => a.done).length;
              const totalCount = session.summary.actionItems.length;
              const authorLabel =
                session.summary.authorRole === 'mentee'
                  ? `Catatan Mentee · ${session.summary.authoredBy ?? session.menteeName}`
                  : `Disusun oleh Praktisi · ${session.summary.authoredBy ?? mentor.name}`;

              return (
                <article
                  key={session.id}
                  className="rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#3B1C5A]/10 pb-4">
                    <div className="flex items-start gap-4">
                      <MentorAvatar mentor={mentor} size="md" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#3B1C5A]">{mentor.track}</span>
                          <span aria-hidden="true" className="text-[#3B1C5A]/30">·</span>
                          <span className="rounded bg-[#3B1C5A] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#E6B44C]">
                            {mentor.affiliation}
                          </span>
                          <span aria-hidden="true" className="text-[#3B1C5A]/30">·</span>
                          <span className="font-mono text-[11px] text-[#5A4B6C] tabular-nums">
                            {session.date} · {session.timeSlot}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-xl font-bold text-[#1E102E]">
                          {session.topic}
                        </h3>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B1C5A]">
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {authorLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenSummary(session)}
                      className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[#3B1C5A] px-3.5 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Sunting / Tambah Catatan
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="rounded-xl border border-[#3B1C5A]/10 bg-white p-4">
                        <h4 className="text-xs font-bold text-[#3B1C5A]">
                          Poin Arahan Praktisi
                        </h4>
                        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-[#1E102E]">
                          {session.summary.guidancePoints.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="mt-0.5 font-mono text-xs font-semibold text-[#3B1C5A] tabular-nums">
                                {String(i + 1).padStart(2, '0')}.
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[#3B1C5A]/10 bg-white p-4">
                        <h4 className="text-xs font-bold text-[#3B1C5A]">
                          Rekomendasi Strategi PR
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#1E102E]">
                          {session.summary.strategyRecommendation}
                        </p>
                      </div>

                      {session.summary.menteeNote && (
                        <div className="rounded-xl border border-[#3B1C5A]/10 bg-white p-4">
                          <h4 className="text-xs font-bold text-[#3B1C5A]">
                            Catatan Tambahan Anda
                          </h4>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#423552]">
                            {session.summary.menteeNote}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 rounded-xl border border-[#3B1C5A]/10 bg-white p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-[#3B1C5A]">
                            Action Items Tindak Lanjut
                          </h4>
                          <span className="rounded bg-[#3B1C5A] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#E6B44C] tabular-nums">
                            {doneCount}/{totalCount} selesai
                          </span>
                        </div>

                        {session.summary.actionItems.length === 0 ? (
                          <p className="mt-3 text-xs text-[#5A4B6C]">
                            Belum ada action items yang dicatat.
                          </p>
                        ) : (
                          <ul className="mt-3 space-y-2">
                            {session.summary.actionItems.map((item) => (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  onClick={() => onToggleActionItem(session.id, item.id)}
                                  className="flex items-start gap-2.5 text-left w-full rounded-lg p-2 hover:bg-[#F6F1E8] transition-colors"
                                >
                                  {item.done ? (
                                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#3B1C5A]" />
                                  ) : (
                                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#5A4B6C]" />
                                  )}
                                  <div>
                                    <p
                                      className={`text-xs leading-relaxed ${
                                        item.done ? 'line-through text-[#5A4B6C]' : 'text-[#1E102E]'
                                      }`}
                                    >
                                      {item.text}
                                    </p>
                                    {item.targetDate && (
                                      <p className="mt-0.5 font-mono text-[11px] text-[#5A4B6C] tabular-nums">
                                        Target: {item.targetDate}
                                      </p>
                                    )}
                                  </div>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <p className="mt-4 border-t border-[#3B1C5A]/10 pt-3 text-[11px] text-[#5A4B6C]">
                        Klik item di atas untuk menandai progres tindak lanjut Anda.
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming Sessions Quick Bridge */}
      {upcomingSessions.length > 0 && (
        <div className="rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#1E102E]">
              Anda memiliki {upcomingSessions.length} sesi aktif terjadwal
            </h3>
            <p className="text-xs text-[#5A4B6C] mt-0.5">
              Sesi terdekat bersama{' '}
              <span className="font-semibold text-[#1E102E]">
                {mentorsMap[upcomingSessions[0].mentorId]?.name}
              </span>{' '}
              ({upcomingSessions[0].date}). Saat sesi selesai, rangkuman arahan dari praktisi akan langsung tersedia di sini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onMarkCompletedAndSummarize(upcomingSessions[0])}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B1C5A] px-4 py-2.5 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Selesaikan &amp; Lihat Summary Praktisi
          </button>
        </div>
      )}
    </section>
  );
}
