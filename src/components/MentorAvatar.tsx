import { useState } from 'react';
import { MentorProfile } from '../types';

interface MentorAvatarProps {
  mentor: MentorProfile;
  size?: 'sm' | 'md' | 'lg';
}

export function MentorAvatar({ mentor, size = 'md' }: MentorAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClasses = {
    sm: 'w-12 h-12 rounded-lg text-sm',
    md: 'w-[76px] h-[76px] rounded-xl text-xl',
    lg: 'w-24 h-24 rounded-xl text-2xl',
  }[size];

  if (mentor.avatarUrl && !imgFailed) {
    return (
      <div
        className={`${sizeClasses} shrink-0 overflow-hidden border border-[#C6B7E2]/80 bg-[#F6F1E8]`}
      >
        <img
          src={mentor.avatarUrl}
          alt={`Potret ${mentor.name}, ${mentor.role} di ${mentor.organization}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses} relative shrink-0 overflow-hidden border border-[#C6B7E2] flex items-center justify-center select-none`}
      style={{
        backgroundColor: mentor.avatarTheme.bg,
        color: mentor.avatarTheme.fg,
      }}
      aria-label={`Inisial ${mentor.name}`}
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-30 pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx="66"
          cy="14"
          r="24"
          stroke={mentor.avatarTheme.accent}
          strokeWidth="1.25"
        />
        <path
          d="M0 64 Q 32 48 80 68"
          stroke={mentor.avatarTheme.accent}
          strokeWidth="1.25"
        />
      </svg>
      <span className="relative font-display font-semibold tracking-tight">
        {mentor.initials}
      </span>
    </div>
  );
}
