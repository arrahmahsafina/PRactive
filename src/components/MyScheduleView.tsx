import {
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  FileText,
  MapPin,
  Square,
  Star,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import { BookingSession, MentorProfile } from '../types';
import { MentorAvatar } from './MentorAvatar';

interface MyScheduleViewProps {
  sessions: BookingSession[];
  mentorsMap: Record<string, MentorProfile>;
  onMarkCompleted: (sessionId: string) => void;
  onCancelSession: (sessionId: string) => void;
  onOpenSummary: (session: BookingSession) => void;
  onReceivePractitionerSummary: (session: BookingSession) => void;
  onToggleActionItem: (sessionId: string, actionId: string) => void;
  onOpenFeedback: (session: BookingSession) => void;
  onExploreMentors: () => void;
}

export function MyScheduleView({
  sessions,
  mentorsMap,
  onMarkCompleted,
  onCancelSession,
  onOpenSummary,
  onReceivePractitionerSummary,
  onToggleActionItem,
  onOpenFeedback,
  onExploreMentors,
}: MyScheduleViewProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'history'>('all');

  const upcomingSessions = sessions.filter((s) => s.status === 'upcoming');
  const historySessions = sessions.filter((s) => s.status !== 'upcoming');

  const displayedSessions =
    activeTab === 'all'
      ? sessions
      : activeTab === 'upcoming'
        ? upcomingSessions
        : historySessions;

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 rounded-2xl bg-[#3B1C5A] p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold text-[#E6B44C]">Workspace Konsultasi</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#E6B44C]">
            Jadwal Saya
          </h1>
          <p className="mt-1.5 text-sm text-[#F6F1E8]/90 max-w-2xl">
            Pantau sesi konsultasi 1-on-1 mendatang, catat rangkuman arahan praktisi pada Session Summary, dan berikan evaluasi pasca-sesi.
          </p>
        </div>

        <button
          type="button"
          onClick={onExploreMentors}
          className="self-start md:self-auto rounded-lg bg-[#E6B44C] px-4 py-2.5 text-xs font-semibold text-[#3B1C5A] hover:bg-[#edc062] transition-colors whitespace-nowrap shrink-0"
        >
          Booking Sesi Baru
        </button>
      </div>

      {/* Segmented Tabs */}
      <div className="mt-6 flex items-center justify-between flex-wrap gap-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#F6F1E8] border border-[#3B1C5A]/15 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'all'
                ? 'bg-[#3B1C5A] text-[#E6B44C] shadow-xs'
                : 'text-[#1E102E] hover:bg-[#C6B7E2]/45'
            }`}
          >
            Semua Sesi ({sessions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'upcoming'
                ? 'bg-[#3B1C5A] text-[#E6B44C] shadow-xs'
                : 'text-[#1E102E] hover:bg-[#C6B7E2]/45'
            }`}
          >
            Sesi Aktif ({upcomingSessions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'history'
                ? 'bg-[#3B1C5A] text-[#E6B44C] shadow-xs'
                : 'text-[#1E102E] hover:bg-[#C6B7E2]/45'
            }`}
          >
            Riwayat Sesi ({historySessions.length})
          </button>
        </div>

        <p className="rounded-lg bg-[#F6F1E8]/90 px-3 py-1.5 text-xs font-medium text-[#1E102E]">
          Klik &ldquo;Tandai Selesai&rdquo; pada sesi aktif untuk langsung mengisi Session Summary &amp; Penilaian.
        </p>
      </div>

      {/* Session List */}
      {displayedSessions.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-10 text-center">
          <h2 className="font-display text-lg font-semibold text-[#1E102E]">
            Belum ada sesi pada kategori ini
          </h2>
          <p className="mt-1.5 text-sm text-[#5A4B6C] max-w-md mx-auto">
            Pilih salah satu dari 30 praktisi kehumasan terafiliasi PERHUMAS, APPRI, PRSI, IABC Indonesia, IPRA Indonesia, FORHUMAS BUMN, BAKOHUMAS, atau ISKI untuk memulai konsultasi 1-on-1.
          </p>
          <button
            type="button"
            onClick={onExploreMentors}
            className="mt-5 rounded-lg bg-[#3B1C5A] px-5 py-2.5 text-sm font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors"
          >
            Eksplorasi Praktisi Sekarang
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {displayedSessions.map((session) => {
            const mentor = mentorsMap[session.mentorId];
            if (!mentor) return null;

            const completedActionCount =
              session.summary?.actionItems.filter((a) => a.done).length ?? 0;
            const totalActionCount = session.summary?.actionItems.length ?? 0;

            return (
              <article
                key={session.id}
                className="rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-6"
              >
                {/* Top Strip */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <MentorAvatar mentor={mentor} size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            session.status === 'upcoming'
                              ? 'text-[#3B1C5A]'
                              : session.status === 'completed'
                                ? 'text-emerald-800'
                                : 'text-[#5A4B6C]'
                          }`}
                        >
                          {session.status === 'upcoming'
                            ? 'Sesi Aktif · Terjadwal'
                            : session.status === 'completed'
                              ? 'Sesi Selesai'
                              : 'Dibatalkan'}
                        </span>
                        <span aria-hidden="true" className="text-[#3B1C5A]/30">
                          ·
                        </span>
                        <span className="text-[#5A4B6C]">{mentor.track}</span>
                        <span aria-hidden="true" className="text-[#3B1C5A]/30">
                          ·
                        </span>
                        <span className="rounded bg-[#3B1C5A] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#E6B44C]">
                          {mentor.affiliation}
                        </span>
                      </div>

                      <h2 className="mt-1.5 font-display text-xl font-bold text-[#1E102E]">
                        {session.topic}
                      </h2>
                      <p className="text-sm text-[#423552]">
                        Bersama <span className="font-semibold text-[#1E102E]">{mentor.name}</span> —{' '}
                        {mentor.role}, {mentor.organization}
                      </p>

                      {/* Schedule Metadata */}
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5A4B6C]">
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#1E102E]">
                          <Calendar className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                          {session.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#1E102E]">
                          <Clock className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                          {session.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#1E102E]">
                          {session.mode === 'Online' ? (
                            <Video className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                          )}
                          <span className="font-medium">{session.mode}:</span> {session.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Primary Row Actions */}
                  {session.status === 'upcoming' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMarkCompleted(session.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B1C5A] px-3.5 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#E6B44C]" aria-hidden="true" />
                        Tandai Selesai
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelSession(session.id)}
                        className="rounded-lg border border-[#3B1C5A]/20 bg-white px-3 py-2 text-xs font-medium text-[#5A4B6C] hover:bg-[#C6B7E2]/30 hover:text-[#1E102E] transition-colors whitespace-nowrap shrink-0"
                      >
                        Batalkan
                      </button>
                    </div>
                  )}

                  {session.status === 'completed' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!session.summary ? (
                        <button
                          type="button"
                          onClick={() => onReceivePractitionerSummary(session)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B1C5A]/25 bg-[#C6B7E2]/45 px-3.5 py-2 text-xs font-semibold text-[#1E102E] hover:bg-[#C6B7E2]/70 transition-colors whitespace-nowrap shrink-0"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          Terima Rangkuman Praktisi
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenSummary(session)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B1C5A]/25 bg-[#C6B7E2]/45 px-3.5 py-2 text-xs font-semibold text-[#1E102E] hover:bg-[#C6B7E2]/70 transition-colors whitespace-nowrap shrink-0"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          Buka &amp; Sunting Summary
                        </button>
                      )}
                      {!session.review && (
                        <button
                          type="button"
                          onClick={() => onOpenFeedback(session)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B1C5A] px-3.5 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Star className="h-3.5 w-3.5 text-[#E6B44C] fill-[#E6B44C]" aria-hidden="true" />
                          Beri Penilaian
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Brief Box */}
                <div className="mt-5 border-t border-[#3B1C5A]/10 pt-4">
                  <p className="text-xs font-semibold text-[#5A4B6C]">
                    Brief / Tujuan Kasus ({session.menteeName} · {session.menteeStage})
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#1E102E]">{session.brief}</p>
                </div>

                {/* Inline Session Summary Preview & Interactive Action Items */}
                {session.status === 'completed' && session.summary && (
                  <div className="mt-5 rounded-xl border border-[#3B1C5A]/15 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#1E102E]">
                          Session Summary Tersimpan
                        </h3>
                        <p className="text-[11px] font-semibold text-[#3B1C5A]">
                          {session.summary.authorRole === 'mentee'
                            ? `Catatan Mentee · ${session.summary.authoredBy ?? session.menteeName}`
                            : `Disusun oleh Praktisi · ${session.summary.authoredBy ?? mentor.name}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSummary(session)}
                        className="text-xs font-semibold text-[#3B1C5A] hover:underline"
                      >
                        Sunting / Tambah Catatan
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <p className="text-xs font-semibold text-[#3B1C5A]">
                          Poin Arahan Praktisi
                        </p>
                        <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#1E102E]">
                          {session.summary.guidancePoints.map((pt, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="font-mono text-[#5A4B6C] tabular-nums">
                                {idx + 1}.
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="mt-3 text-xs font-semibold text-[#3B1C5A]">
                          Rekomendasi Strategi PR
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#423552]">
                          {session.summary.strategyRecommendation}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-[#3B1C5A]">
                            Action Items Tindak Lanjut
                          </p>
                          <span className="text-[11px] font-mono tabular-nums text-[#5A4B6C]">
                            {completedActionCount}/{totalActionCount} selesai
                          </span>
                        </div>
                        {session.summary.actionItems.length === 0 ? (
                          <p className="mt-1.5 text-xs text-[#5A4B6C]">
                            Belum ada action item ditambahkan.
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-2">
                            {session.summary.actionItems.map((item) => (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  onClick={() => onToggleActionItem(session.id, item.id)}
                                  className="flex items-start gap-2 text-left text-xs w-full rounded-md p-1.5 hover:bg-[#F6F1E8] transition-colors"
                                >
                                  {item.done ? (
                                    <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B1C5A]" />
                                  ) : (
                                    <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5A4B6C]" />
                                  )}
                                  <span
                                    className={
                                      item.done ? 'line-through text-[#5A4B6C]' : 'text-[#1E102E]'
                                    }
                                  >
                                    {item.text}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Inline Review Display */}
                {session.status === 'completed' && session.review && (
                  <div className="mt-4 border-t border-[#3B1C5A]/10 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#1E102E]">Evaluasi Anda:</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1E102E] tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-[#E6B44C] text-[#E6B44C]" />
                          {session.review.rating}.0 / 5.0
                        </span>
                        <span className="text-[#3B1C5A]/30">·</span>
                        <span className="font-medium text-[#3B1C5A]">
                          {session.review.tags.join(' · ')}
                        </span>
                      </div>
                      <p className="text-[#423552] italic">“{session.review.comment}”</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
