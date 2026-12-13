import { ArrowUpRight, MapPin, Star, Video } from 'lucide-react';
import { MentorProfile } from '../types';
import { MentorAvatar } from './MentorAvatar';

interface MentorCardProps {
  mentor: MentorProfile;
  rating: number;
  reviewCount: number;
  onViewDetail: (mentor: MentorProfile) => void;
  onBookSession: (mentor: MentorProfile) => void;
}

export function MentorCard({
  mentor,
  rating,
  reviewCount,
  onViewDetail,
  onBookSession,
}: MentorCardProps) {
  const modeLabel =
    mentor.modeAvailability === 'Online & Offline'
      ? `Online & Offline (${mentor.offlineCity})`
      : mentor.modeAvailability === 'Offline'
        ? `Offline (${mentor.offlineCity})`
        : 'Online';

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-6 transition-colors duration-150 hover:border-[#3B1C5A]/50">
      <div>
        {/* Header: Portrait + Identity */}
        <div className="flex items-start gap-4">
          <MentorAvatar mentor={mentor} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => onViewDetail(mentor)}
                className="text-left font-display text-lg font-semibold leading-snug text-[#1E102E] hover:text-[#3B1C5A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A] rounded"
              >
                {mentor.name}
              </button>
              <span className="shrink-0 rounded-md bg-[#3B1C5A] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[#E6B44C]">
                {mentor.affiliation}
              </span>
            </div>

            <p className="mt-1 text-sm font-medium text-[#2A1742] leading-snug">
              {mentor.role}
            </p>
            <p className="text-xs text-[#5A4B6C] leading-snug mt-0.5 truncate">
              {mentor.organization}
            </p>
          </div>
        </div>

        {/* Clean Unboxed Metadata Line */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-y border-[#3B1C5A]/10 py-2.5 text-xs text-[#5A4B6C]">
          <span className="font-semibold text-[#1E102E]">{mentor.track}</span>
          <span aria-hidden="true" className="text-[#3B1C5A]/30">
            ·
          </span>
          <span className="tabular-nums">{mentor.experienceYears} thn pengalaman</span>
          <span aria-hidden="true" className="text-[#3B1C5A]/30">
            ·
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#1E102E] tabular-nums">
            <Star className="h-3.5 w-3.5 fill-[#E6B44C] text-[#E6B44C]" aria-hidden="true" />
            {rating.toFixed(1)}
            <span className="font-normal text-[#5A4B6C]">({reviewCount})</span>
          </span>
        </div>

        {/* Bio */}
        <p className="mt-3.5 text-sm leading-relaxed text-[#423552] line-clamp-2">
          {mentor.bio}
        </p>

        {/* Topics */}
        <div className="mt-4">
          <p className="text-xs font-semibold text-[#5A4B6C]">Topik konsultasi</p>
          <ul className="mt-1.5 space-y-1">
            {mentor.topics.slice(0, 3).map((topic) => (
              <li
                key={topic}
                className="text-[13px] text-[#1E102E] leading-snug flex items-start gap-2"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E6B44C]" aria-hidden="true" />
                <span className="line-clamp-1">{topic}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-4 border-t border-[#3B1C5A]/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-[#5A4B6C] min-w-0">
          {mentor.modeAvailability === 'Offline' ? (
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3B1C5A]" aria-hidden="true" />
          ) : (
            <Video className="h-3.5 w-3.5 shrink-0 text-[#3B1C5A]" aria-hidden="true" />
          )}
          <span className="truncate">{modeLabel}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onViewDetail(mentor)}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-[#1E102E] hover:bg-[#C6B7E2]/50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A]"
          >
            Profil
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onBookSession(mentor)}
            className="rounded-lg bg-[#3B1C5A] px-3.5 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A] focus-visible:ring-offset-2"
          >
            Booking Sesi
          </button>
        </div>
      </div>
    </article>
  );
}
