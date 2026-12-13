import { CheckCircle2, Star } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FEEDBACK_TAGS } from '../data/mentors';
import { BookingSession, FeedbackTag, MentorProfile, ReviewItem } from '../types';
import { MentorAvatar } from './MentorAvatar';

interface FeedbackWorkspaceProps {
  sessions: BookingSession[];
  mentorsMap: Record<string, MentorProfile>;
  mentorStatsMap: Record<string, { rating: number; reviewCount: number; reviews: ReviewItem[] }>;
  onSubmitReview: (sessionId: string, review: ReviewItem) => void;
  onMarkCompleted: (sessionId: string) => void;
  onExploreMentors: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Perlu banyak perbaikan',
  2: 'Cukup membantu',
  3: 'Baik & informatif',
  4: 'Sangat membantu',
  5: 'Luar biasa & berdampak',
};

export function FeedbackWorkspace({
  sessions,
  mentorsMap,
  mentorStatsMap,
  onSubmitReview,
  onMarkCompleted,
  onExploreMentors,
}: FeedbackWorkspaceProps) {
  const completedUnreviewed = sessions.filter((s) => s.status === 'completed' && !s.review);
  const completedReviewed = sessions.filter((s) => s.status === 'completed' && s.review);
  const upcomingSessions = sessions.filter((s) => s.status === 'upcoming');

  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    completedUnreviewed[0]?.id || ''
  );
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<FeedbackTag[]>([
    'Studi Kasus Relevan',
    'Praktis & Aplikatif',
  ]);
  const [comment, setComment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const currentTarget =
    completedUnreviewed.find((s) => s.id === selectedSessionId) || completedUnreviewed[0] || null;
  const currentMentor = currentTarget ? mentorsMap[currentTarget.mentorId] : null;
  const activeRating = hoveredRating ?? rating;

  const toggleTag = (tag: FeedbackTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentTarget) return;
    if (selectedTags.length === 0) {
      setErrorMsg('Pilih minimal 1 tag penilaian.');
      return;
    }
    if (comment.trim().length < 15) {
      setErrorMsg('Tuliskan ulasan singkat minimal 15 karakter.');
      return;
    }

    onSubmitReview(currentTarget.id, {
      id: `rev-${Date.now()}`,
      reviewerName: currentTarget.menteeName,
      reviewerStage: currentTarget.menteeStage,
      rating,
      tags: selectedTags,
      comment: comment.trim(),
      createdAt: '2026-12-13',
    });

    setComment('');
    setErrorMsg('');
    setRating(5);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 rounded-2xl bg-[#3B1C5A] p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold text-[#E6B44C]">Evaluasi Pasca-Sesi</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#E6B44C]">
            Penilaian &amp; Feedback Mentor
          </h1>
          <p className="mt-1.5 text-sm text-[#F6F1E8]/90 max-w-2xl">
            Beri rating bintang 1–5, pilih tag evaluasi, dan tulis ulasan untuk sesi yang telah selesai. Penilaian Anda otomatis memperbarui skor rating pada profil praktisi.
          </p>
        </div>

        <button
          type="button"
          onClick={onExploreMentors}
          className="self-start md:self-auto rounded-lg bg-[#E6B44C] px-4 py-2.5 text-xs font-semibold text-[#3B1C5A] hover:bg-[#edc062] transition-colors whitespace-nowrap shrink-0"
        >
          Lihat Profil Praktisi
        </button>
      </div>

      {/* Inline Evaluation Form */}
      {currentTarget && currentMentor ? (
        <div className="rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#3B1C5A]/10 pb-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1E102E]">
                Form Evaluasi Sesi Selesai
              </h2>
              <p className="text-xs text-[#5A4B6C] mt-0.5">
                Pilih sesi yang ingin Anda nilai, lalu kirim rating dan ulasan.
              </p>
            </div>

            {completedUnreviewed.length > 1 && (
              <select
                value={currentTarget.id}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                aria-label="Pilih sesi selesai untuk dinilai"
                className="rounded-lg border border-[#3B1C5A]/20 bg-white px-3 py-2 text-xs font-medium text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none"
              >
                {completedUnreviewed.map((s) => (
                  <option key={s.id} value={s.id}>
                    {mentorsMap[s.mentorId]?.name} — {s.topic} ({s.date})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="mt-5 flex items-center gap-4 rounded-xl border border-[#3B1C5A]/15 bg-white p-4">
            <MentorAvatar mentor={currentMentor} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-bold text-[#1E102E]">
                  {currentMentor.name}
                </span>
                <span className="rounded bg-[#3B1C5A] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#E6B44C]">
                  {currentMentor.affiliation}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E102E] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-[#E6B44C] text-[#E6B44C]" />
                  Skor saat ini: {(mentorStatsMap[currentMentor.id]?.rating ?? currentMentor.baseRating).toFixed(1)} (
                  {mentorStatsMap[currentMentor.id]?.reviewCount ?? currentMentor.baseReviewCount} ulasan)
                </span>
              </div>
              <p className="text-xs text-[#5A4B6C] mt-0.5">
                {currentMentor.role} · {currentMentor.organization}
              </p>
              <p className="text-xs font-medium text-[#3B1C5A] mt-1">
                Topik Sesi: {currentTarget.topic} ({currentTarget.date})
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <span className="block text-xs font-semibold text-[#1E102E]">
                1. Rating Bintang (1–5)
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(null)}
                    aria-label={`Beri ${star} bintang`}
                    className="rounded-lg bg-white border border-[#3B1C5A]/15 p-2 hover:border-[#3B1C5A] transition-colors"
                  >
                    <Star
                      className={`h-6 w-6 transition-colors ${
                        star <= activeRating
                          ? 'fill-[#E6B44C] text-[#E6B44C]'
                          : 'text-[#C6B7E2]'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-semibold text-[#3B1C5A] tabular-nums">
                  {activeRating}.0 — {RATING_LABELS[activeRating]}
                </span>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1E102E]">
                2. Tag Penilaian
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {FEEDBACK_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#3B1C5A] bg-[#3B1C5A] text-[#E6B44C]'
                          : 'border-[#3B1C5A]/20 bg-white text-[#1E102E] hover:bg-[#C6B7E2]/35'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="workspace-review-comment" className="block text-xs font-semibold text-[#1E102E]">
                3. Ulasan Pasca-Sesi
              </label>
              <textarea
                id="workspace-review-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Bagikan pengalaman Anda dan insight konkret yang didapat selama sesi konsultasi..."
                className="mt-2 w-full rounded-lg border border-[#3B1C5A]/20 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-[#3B1C5A] px-5 py-2.5 text-sm font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors"
              >
                Kirim Penilaian &amp; Perbarui Skor Mentor
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1E102E]">
              Semua sesi selesai sudah dinilai
            </h2>
            <p className="text-xs text-[#5A4B6C] mt-1">
              {upcomingSessions.length > 0
                ? `Anda memiliki ${upcomingSessions.length} sesi aktif yang dapat ditandai selesai untuk membuka evaluasi baru.`
                : 'Booking sesi konsultasi baru dengan salah satu dari 18 praktisi kehumasan untuk memberikan evaluasi tambahan.'}
            </p>
          </div>
          {upcomingSessions.length > 0 ? (
            <button
              type="button"
              onClick={() => onMarkCompleted(upcomingSessions[0].id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B1C5A] px-4 py-2.5 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Selesaikan Sesi Aktif &amp; Nilai
            </button>
          ) : (
            <button
              type="button"
              onClick={onExploreMentors}
              className="rounded-lg bg-[#3B1C5A] px-4 py-2.5 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0"
            >
              Eksplorasi 18 Praktisi
            </button>
          )}
        </div>
      )}

      {/* Submitted Reviews History */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1E102E]">
          Riwayat Penilaian &amp; Ulasan Anda ({completedReviewed.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {completedReviewed.map((session) => {
            const mentor = mentorsMap[session.mentorId];
            if (!mentor || !session.review) return null;
            const liveStats = mentorStatsMap[mentor.id];

            return (
              <article
                key={session.id}
                className="rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <MentorAvatar mentor={mentor} size="sm" />
                    <div>
                      <h3 className="font-display text-base font-bold text-[#1E102E]">
                        {mentor.name}
                      </h3>
                      <p className="text-xs text-[#5A4B6C]">
                        {mentor.track} · {mentor.affiliation}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 rounded bg-[#3B1C5A] px-2 py-0.5 text-xs font-semibold text-[#E6B44C] tabular-nums">
                      <Star className="h-3 w-3 fill-[#E6B44C] text-[#E6B44C]" />
                      {session.review.rating}.0
                    </span>
                    <p className="mt-1 text-[11px] text-[#5A4B6C] tabular-nums">
                      Skor profil: {(liveStats?.rating ?? mentor.baseRating).toFixed(1)} ({liveStats?.reviewCount})
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs font-semibold text-[#3B1C5A]">{session.topic}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1E102E]">
                  “{session.review.comment}”
                </p>
                <p className="mt-2.5 text-xs font-medium text-[#5A4B6C]">
                  {session.review.tags.join(' · ')}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
