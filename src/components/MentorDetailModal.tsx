import { Calendar, Check, MapPin, Star, Video, X } from 'lucide-react';
import { useEffect } from 'react';
import { MentorProfile, ReviewItem } from '../types';
import { MentorAvatar } from './MentorAvatar';

interface MentorDetailModalProps {
  mentor: MentorProfile | null;
  rating: number;
  reviewCount: number;
  reviews: ReviewItem[];
  onClose: () => void;
  onBook: (mentor: MentorProfile, preselectedTopic?: string) => void;
}

const AFFILIATION_DESCRIPTIONS: Record<MentorProfile['affiliation'], string> = {
  PERHUMAS:
    'Perhimpunan Hubungan Masyarakat Indonesia — Asosiasi profesi humas tertua dan terbesar di Indonesia.',
  APPRI:
    'Asosiasi Perusahaan Public Relations Indonesia — Induk organisasi konsultan dan agensi PR independen.',
  PRSI:
    'Public Relations Society of Indonesia — Wadah profesional komunikasi strategis dan praktisi PR lintas industri.',
  'IABC Indonesia':
    'International Association of Business Communicators Indonesia — Jejaring global komunikator bisnis, komunikasi internal, dan ESG.',
  'IPRA Indonesia':
    'International Public Relations Association Chapter Indonesia — Asosiasi praktisi PR internasional dengan fokus etika, krisis, dan reputasi global.',
  'FORHUMAS BUMN':
    'Forum Komunikasi & Kehumasan BUMN — Sinergi praktisi humas seluruh perusahaan milik negara di Indonesia.',
  BAKOHUMAS:
    'Badan Koordinasi Hubungan Masyarakat Pemerintah — Wadah koordinasi kehumasan kementerian, lembaga negara, dan pemda.',
  ISKI:
    'Ikatan Sarjana Komunikasi Indonesia — Organisasi profesi akademisi, peneliti komunikasi, dan praktisi kehumasan strategis.',
};

export function MentorDetailModal({
  mentor,
  rating,
  reviewCount,
  reviews,
  onClose,
  onBook,
}: MentorDetailModalProps) {
  useEffect(() => {
    if (!mentor) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mentor, onClose]);

  if (!mentor) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#221530]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mentor-detail-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C6B7E2]/70 bg-white p-6 md:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail mentor"
          className="absolute right-5 top-5 rounded-lg p-2 text-[#5D526B] hover:bg-[#F6F1E8] hover:text-[#3B1C5A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Top Identity */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-5 pr-10">
          <MentorAvatar mentor={mentor} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D526B]">
              <span className="font-semibold text-[#3B1C5A]">{mentor.track}</span>
              <span aria-hidden="true">·</span>
              <span className="rounded-md bg-[#3B1C5A] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#E6B44C]">
                {mentor.affiliation}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{mentor.experienceYears} tahun pengalaman</span>
            </div>

            <h2
              id="mentor-detail-title"
              className="mt-2 font-display text-2xl font-bold text-[#221530]"
            >
              {mentor.name}
            </h2>
            <p className="text-sm font-medium text-[#3B1C5A]">
              {mentor.role} — {mentor.organization}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5D526B]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#221530] tabular-nums">
                <Star className="h-4 w-4 fill-[#E6B44C] text-[#E6B44C]" aria-hidden="true" />
                {rating.toFixed(1)}
                <span className="font-normal text-[#5D526B]">({reviewCount} ulasan mentee)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                {mentor.modeAvailability === 'Offline' ? (
                  <MapPin className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                ) : (
                  <Video className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                )}
                {mentor.modeAvailability}
                {mentor.offlineAreaHint ? ` (${mentor.offlineAreaHint})` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Bio & Affiliation Context */}
        <div className="mt-6 space-y-4 border-t border-[#F6F1E8] pt-5">
          <div>
            <h3 className="text-sm font-semibold text-[#221530]">Profil Praktisi</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A3F57]">{mentor.bio}</p>
            <p className="mt-2 text-xs text-[#5D526B] leading-relaxed">
              Afiliasi {mentor.affiliation}: {AFFILIATION_DESCRIPTIONS[mentor.affiliation]}
            </p>
          </div>

          {/* Consultation Topics */}
          <div>
            <h3 className="text-sm font-semibold text-[#221530]">
              Topik Konsultasi 1-on-1 (Klik topik untuk langsung booking)
            </h3>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {mentor.topics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => onBook(mentor, topic)}
                  className="flex items-start gap-2.5 rounded-lg border border-[#C6B7E2]/65 bg-[#F6F1E8]/60 p-3 text-left text-xs font-medium text-[#221530] hover:border-[#3B1C5A] hover:bg-[#C6B7E2]/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A]"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B1C5A]" aria-hidden="true" />
                  <span>{topic}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="border-t border-[#F6F1E8] pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#221530]">
                Ulasan & Evaluasi Mentee ({reviews.length})
              </h3>
              <span className="text-xs text-[#5D526B] tabular-nums">
                Skor rata-rata {rating.toFixed(1)} / 5.0
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-[#C6B7E2]/55 bg-[#F6F1E8]/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="font-semibold text-[#221530]">{rev.reviewerName}</span>
                      <span className="mx-1.5 text-[#C6B7E2]">·</span>
                      <span className="text-[#5D526B]">{rev.reviewerStage}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-[#221530] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[#E6B44C] text-[#E6B44C]" aria-hidden="true" />
                        {rev.rating}.0
                      </span>
                      <span className="text-[#5D526B] font-mono tabular-nums text-[11px]">
                        {rev.createdAt}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#221530]">{rev.comment}</p>
                  {rev.tags.length > 0 && (
                    <p className="mt-2 text-xs text-[#3B1C5A] font-medium">
                      {rev.tags.join(' · ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Modal CTA */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#C6B7E2]/50 pt-5">
          <div className="text-xs text-[#5D526B]">
            Slot tersedia:{' '}
            <span className="font-mono font-medium text-[#221530]">
              {mentor.availableTimeSlots.join(', ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onBook(mentor)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3B1C5A] px-5 py-2.5 text-sm font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A] focus-visible:ring-offset-2"
          >
            <Calendar className="h-4 w-4 text-[#E6B44C]" aria-hidden="true" />
            Booking Sesi 1-on-1
          </button>
        </div>
      </div>
    </div>
  );
}
