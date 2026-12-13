import { Star, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { FEEDBACK_TAGS } from '../data/mentors';
import { BookingSession, FeedbackTag, MentorProfile, ReviewItem } from '../types';
import { MentorAvatar } from './MentorAvatar';

interface FeedbackModalProps {
  session: BookingSession | null;
  mentor: MentorProfile | null;
  onClose: () => void;
  onSubmitReview: (sessionId: string, review: ReviewItem) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Perlu banyak perbaikan',
  2: 'Cukup membantu',
  3: 'Baik & informatif',
  4: 'Sangat membantu',
  5: 'Luar biasa & berdampak',
};

export function FeedbackModal({
  session,
  mentor,
  onClose,
  onSubmitReview,
}: FeedbackModalProps) {
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<FeedbackTag[]>(['Studi Kasus Relevan']);
  const [comment, setComment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!session) return;
    setRating(session.review?.rating || 5);
    setSelectedTags(session.review?.tags || ['Studi Kasus Relevan']);
    setComment(session.review?.comment || '');
    setErrorMsg('');
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [session, onClose]);

  if (!session || !mentor) return null;

  const toggleTag = (tag: FeedbackTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const activeRating = hoveredRating ?? rating;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (selectedTags.length === 0) {
      setErrorMsg('Pilih minimal 1 tag penilaian yang menggambarkan sesi ini.');
      return;
    }
    if (comment.trim().length < 15) {
      setErrorMsg('Tuliskan ulasan singkat minimal 15 karakter agar bermanfaat bagi calon mentee lain.');
      return;
    }

    onSubmitReview(session.id, {
      id: `rev-${Date.now()}`,
      reviewerName: session.menteeName,
      reviewerStage: session.menteeStage,
      rating,
      tags: selectedTags,
      comment: comment.trim(),
      createdAt: '2026-12-13',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#221530]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#C6B7E2]/70 bg-white p-6 md:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup form penilaian"
          className="absolute right-5 top-5 rounded-lg p-2 text-[#5D526B] hover:bg-[#F6F1E8] hover:text-[#3B1C5A] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-10">
          <p className="text-xs font-semibold text-[#3B1C5A]">Evaluasi Pasca-Sesi</p>
          <h2 id="feedback-modal-title" className="mt-1 font-display text-2xl font-bold text-[#221530]">
            Penilaian & Feedback Mentor
          </h2>
        </div>

        <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-[#C6B7E2]/60 bg-[#F6F1E8]/80 p-3.5">
          <MentorAvatar mentor={mentor} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#221530]">{mentor.name}</p>
            <p className="text-xs text-[#5D526B] truncate">
              {session.topic} · <span className="font-mono tabular-nums">{session.date}</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Star Rating */}
          <div>
            <span className="block text-xs font-semibold text-[#221530]">
              Skor Kepuasan Sesi (1–5 Bintang)
            </span>
            <div className="mt-2.5 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(null)}
                  aria-label={`Beri ${star} bintang`}
                  className="rounded-lg p-1.5 hover:bg-[#F6F1E8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A]"
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${
                      star <= activeRating
                        ? 'fill-[#E6B44C] text-[#E6B44C]'
                        : 'text-[#C6B7E2]'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-medium text-[#3B1C5A] tabular-nums">
                {activeRating}.0 — {RATING_LABELS[activeRating]}
              </span>
            </div>
          </div>

          {/* Evaluation Tags */}
          <div>
            <span className="block text-xs font-semibold text-[#221530]">
              Pilih Tag Penilaian (Bisa lebih dari satu)
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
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
                        : 'border-[#C6B7E2] bg-white text-[#1E102E] hover:bg-[#C6B7E2]/25'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Written Review */}
          <div>
            <label htmlFor="review-comment" className="block text-xs font-semibold text-[#221530]">
              Ulasan Anda
            </label>
            <p className="mt-0.5 text-xs text-[#5D526B]">
              Ulasan akan ditampilkan di profil {mentor.name} dan otomatis memperbarui skor rating praktisi.
            </p>
            <textarea
              id="review-comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ceritakan apa wawasan paling berharga yang Anda dapatkan dari konsultasi bersama praktisi ini..."
              className="mt-2 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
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

          <div className="flex items-center justify-end gap-3 border-t border-[#C6B7E2]/50 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-[#3B1C5A] hover:bg-[#F6F1E8] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3B1C5A] px-5 py-2.5 text-sm font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A] focus-visible:ring-offset-2"
            >
              Kirim Penilaian & Perbarui Skor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
