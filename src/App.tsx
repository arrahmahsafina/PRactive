import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileText,
  LogOut,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { FeedbackModal } from './components/FeedbackModal';
import { FeedbackWorkspace } from './components/FeedbackWorkspace';
import { LoginView } from './components/LoginView';
import { MentorAvatar } from './components/MentorAvatar';
import { MentorCard } from './components/MentorCard';
import { MentorDetailModal } from './components/MentorDetailModal';
import { MyScheduleView } from './components/MyScheduleView';
import { SessionSummaryModal } from './components/SessionSummaryModal';
import { SessionSummaryWorkspace } from './components/SessionSummaryWorkspace';
import { INITIAL_SESSIONS } from './data/initialSessions';
import { AFFILIATIONS, MENTORS, PR_TRACKS, SESSION_MODES } from './data/mentors';
import { createPractitionerSummary } from './data/practitionerSummaryTemplates';
import {
  Affiliation,
  AuthUser,
  BookingSession,
  MentorProfile,
  PrTrack,
  ReviewItem,
  SessionModeAvailability,
  SessionSummary,
} from './types';

type ActiveView = 'explore' | 'schedule' | 'summary' | 'feedback';

export default function App() {
  // Auth token & user stay strictly in React memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>('explore');
  const [sessions, setSessions] = useState<BookingSession[]>(INITIAL_SESSIONS);

  // Directory filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrack, setSelectedTrack] = useState<PrTrack | 'Semua'>('Semua');
  const [selectedAffiliation, setSelectedAffiliation] = useState<Affiliation | 'Semua'>('Semua');
  const [selectedMode, setSelectedMode] = useState<SessionModeAvailability | 'Semua'>('Semua');

  // Modals
  const [detailMentor, setDetailMentor] = useState<MentorProfile | null>(null);
  const [bookingTarget, setBookingTarget] = useState<{
    mentor: MentorProfile;
    topic?: string;
  } | null>(null);
  const [summarySessionId, setSummarySessionId] = useState<string | null>(null);
  const [feedbackSessionId, setFeedbackSessionId] = useState<string | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<{ message: string; showScheduleLink?: boolean } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authToken) return;
    let active = true;
    fetch('/api/sessions', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { sessions?: BookingSession[] } | null) => {
        if (active && data && Array.isArray(data.sessions)) {
          setSessions(data.sessions);
        }
      })
      .catch(() => {
        // Keep current in-memory sessions if network fails
      });
    return () => {
      active = false;
    };
  }, [authToken]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAuthSuccess = ({ token, user }: { token: string; user: AuthUser }) => {
    setAuthToken(token);
    setAuthUser(user);
    setActiveView('explore');
    setToast({ message: `Selamat datang, ${user.name}!` });
  };

  const handleLogout = () => {
    setAuthToken(null);
    setAuthUser(null);
    setSessions(INITIAL_SESSIONS);
    setDetailMentor(null);
    setBookingTarget(null);
    setSummarySessionId(null);
    setFeedbackSessionId(null);
    setToast(null);
  };

  const mentorsMap = useMemo(() => {
    const map: Record<string, MentorProfile> = {};
    MENTORS.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, []);

  // Compute live ratings & combined reviews per mentor from completed session reviews
  const mentorStatsMap = useMemo(() => {
    const stats: Record<
      string,
      { rating: number; reviewCount: number; reviews: ReviewItem[] }
    > = {};

    MENTORS.forEach((mentor) => {
      const userReviews = sessions
        .filter((s) => s.mentorId === mentor.id && s.review)
        .map((s) => s.review as ReviewItem);

      const totalReviews = mentor.baseReviewCount + userReviews.length;
      const weightedSum =
        mentor.baseRating * mentor.baseReviewCount +
        userReviews.reduce((acc, r) => acc + r.rating, 0);

      const avgRating = totalReviews > 0 ? weightedSum / totalReviews : mentor.baseRating;

      stats[mentor.id] = {
        rating: Number(avgRating.toFixed(1)),
        reviewCount: totalReviews,
        reviews: [...userReviews, ...mentor.initialReviews],
      };
    });

    return stats;
  }, [sessions]);

  const filteredMentors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENTORS.filter((mentor) => {
      if (selectedTrack !== 'Semua' && mentor.track !== selectedTrack) return false;
      if (selectedAffiliation !== 'Semua' && mentor.affiliation !== selectedAffiliation) return false;
      if (selectedMode !== 'Semua' && mentor.modeAvailability !== selectedMode) return false;

      if (!q) return true;
      const haystack = [
        mentor.name,
        mentor.role,
        mentor.organization,
        mentor.track,
        mentor.affiliation,
        mentor.offlineCity || '',
        ...mentor.topics,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, selectedTrack, selectedAffiliation, selectedMode]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedTrack !== 'Semua' ||
    selectedAffiliation !== 'Semua' ||
    selectedMode !== 'Semua';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTrack('Semua');
    setSelectedAffiliation('Semua');
    setSelectedMode('Semua');
  };

  const upcomingCount = sessions.filter((s) => s.status === 'upcoming').length;
  const completedUnreviewedCount = sessions.filter(
    (s) => s.status === 'completed' && !s.review
  ).length;

  const navigateToDirectory = (focusSearch = false) => {
    setActiveView('explore');
    setTimeout(() => {
      const el = document.getElementById('direktori');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (focusSearch) searchInputRef.current?.focus();
    }, 60);
  };

  const navigateToSection = (id: string) => {
    setActiveView('explore');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const syncSessionPatch = (
    sessionId: string,
    patch: Partial<Pick<BookingSession, 'status' | 'summary' | 'review'>>
  ) => {
    if (!authToken) return;
    fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(patch),
    }).catch(() => {
      // Optimistic state already updated
    });
  };

  const handleConfirmBooking = async (
    payload: Omit<BookingSession, 'id' | 'createdAt' | 'status'>
  ) => {
    const tempSession: BookingSession = {
      ...payload,
      id: `ses-${Date.now()}`,
      status: 'upcoming',
      createdAt: new Date().toISOString(),
    };

    if (authToken) {
      try {
        const res = await fetch('/api/sessions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { session?: BookingSession };
        if (res.ok && data.session) {
          setSessions((prev) => [data.session!, ...prev]);
        } else {
          setSessions((prev) => [tempSession, ...prev]);
        }
      } catch {
        setSessions((prev) => [tempSession, ...prev]);
      }
    } else {
      setSessions((prev) => [tempSession, ...prev]);
    }

    setBookingTarget(null);
    setDetailMentor(null);
    setToast({
      message: `Sesi dengan ${mentorsMap[payload.mentorId]?.name} berhasil dijadwalkan pada ${payload.date}.`,
      showScheduleLink: true,
    });
  };

  const handleMarkCompleted = (sessionId: string) => {
    const targetSession = sessions.find((s) => s.id === sessionId);
    const targetMentor = targetSession ? mentorsMap[targetSession.mentorId] : undefined;
    const nextSummary =
      targetSession?.summary ??
      (targetSession && targetMentor
        ? createPractitionerSummary(targetMentor, targetSession)
        : undefined);

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return { ...s, status: 'completed', summary: nextSummary };
      })
    );
    syncSessionPatch(sessionId, { status: 'completed', summary: nextSummary });
    setToast({
      message: targetMentor
        ? `Sesi selesai! Rangkuman arahan dari ${targetMentor.name} telah tersedia di Session Summary dan Anda kini dapat memberi penilaian.`
        : 'Sesi ditandai selesai. Session Summary dari praktisi telah tersedia dan Anda kini dapat memberikan penilaian.',
    });
  };

  const handleReceivePractitionerSummary = (session: BookingSession) => {
    const mentor = mentorsMap[session.mentorId];
    if (!mentor) return;
    const summary = createPractitionerSummary(mentor, session);
    setSessions((prev) =>
      prev.map((s) => (s.id === session.id ? { ...s, summary } : s))
    );
    syncSessionPatch(session.id, { summary });
    setToast({
      message: `Rangkuman sesi dari ${mentor.name} berhasil diterima dan disimpan di Session Summary.`,
    });
  };

  const handleCancelSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: 'cancelled' } : s))
    );
    syncSessionPatch(sessionId, { status: 'cancelled' });
    setToast({ message: 'Sesi telah dipindahkan ke Riwayat Sesi sebagai dibatalkan.' });
  };

  const handleSaveSummary = (sessionId: string, summary: SessionSummary) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, summary } : s))
    );
    syncSessionPatch(sessionId, { summary });
    setSummarySessionId(null);
    setToast({ message: 'Session Summary berhasil diperbarui dan dapat dibuka kembali kapan saja.' });
  };

  const handleToggleActionItem = (sessionId: string, actionId: string) => {
    let updatedSummary: SessionSummary | undefined;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId || !s.summary) return s;
        updatedSummary = {
          ...s.summary,
          actionItems: s.summary.actionItems.map((item) =>
            item.id === actionId ? { ...item, done: !item.done } : item
          ),
          updatedAt: new Date().toISOString(),
        };
        return { ...s, summary: updatedSummary };
      })
    );
    if (updatedSummary) {
      syncSessionPatch(sessionId, { summary: updatedSummary });
    }
  };

  const handleSubmitReview = (sessionId: string, review: ReviewItem) => {
    const targetSession = sessions.find((s) => s.id === sessionId);
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, review } : s))
    );
    syncSessionPatch(sessionId, { review });
    setFeedbackSessionId(null);
    const mentorName = targetSession ? mentorsMap[targetSession.mentorId]?.name : 'praktisi';
    setToast({
      message: `Terima kasih! Ulasan Anda tersimpan dan skor rating ${mentorName} telah diperbarui.`,
    });
  };

  const activeSummarySession = summarySessionId
    ? sessions.find((s) => s.id === summarySessionId) || null
    : null;
  const activeFeedbackSession = feedbackSessionId
    ? sessions.find((s) => s.id === feedbackSessionId) || null
    : null;

  const sampleSummarySession = sessions.find((s) => s.summary);
  const sampleSummaryMentor = sampleSummarySession
    ? mentorsMap[sampleSummarySession.mentorId]
    : null;

  const sampleReviewSession = sessions.find((s) => s.review);
  const sampleReviewMentor = sampleReviewSession
    ? mentorsMap[sampleReviewSession.mentorId]
    : null;

  if (!authUser || !authToken) {
    return <LoginView onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#C6B7E2] text-[#1E102E]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-[#E6B44C]/25 bg-[#3B1C5A]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark only */}
          <button
            type="button"
            onClick={() => {
              setActiveView('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl font-bold tracking-tight text-[#E6B44C] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B44C] rounded"
          >
            PRactive
          </button>

          {/* Zone 2: Concise single-line nav links surfacing all 4 core features */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F6F1E8]/85"
          >
            <button
              type="button"
              onClick={() => {
                setActiveView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6B44C] ${
                activeView === 'explore' ? 'text-[#E6B44C] font-semibold underline underline-offset-8 decoration-2 decoration-[#E6B44C]' : ''
              }`}
            >
              Eksplorasi Praktisi
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('schedule');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6B44C] tabular-nums ${
                activeView === 'schedule' ? 'text-[#E6B44C] font-semibold underline underline-offset-8 decoration-2 decoration-[#E6B44C]' : ''
              }`}
            >
              Jadwal Saya ({sessions.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('summary');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6B44C] ${
                activeView === 'summary' ? 'text-[#E6B44C] font-semibold underline underline-offset-8 decoration-2 decoration-[#E6B44C]' : ''
              }`}
            >
              Session Summary
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('feedback');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6B44C] tabular-nums ${
                activeView === 'feedback' ? 'text-[#E6B44C] font-semibold underline underline-offset-8 decoration-2 decoration-[#E6B44C]' : ''
              }`}
            >
              Penilaian &amp; Ulasan{completedUnreviewedCount > 0 ? ` (${completedUnreviewedCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: User Identity & Logout */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden lg:inline text-xs font-medium text-[#F6F1E8]/85 whitespace-nowrap">
              {authUser.name}
            </span>
            <button
              type="button"
              onClick={() =>
                activeView === 'explore' ? setActiveView('schedule') : navigateToDirectory(true)
              }
              className="rounded-lg bg-[#E6B44C] px-3.5 py-2 text-xs font-semibold text-[#3B1C5A] hover:bg-[#edc062] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B44C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3B1C5A]"
            >
              {activeView === 'explore'
                ? `Jadwal Saya (${upcomingCount})`
                : 'Cari Praktisi'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar ke halaman login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F6F1E8]/25 px-3 py-2 text-xs font-medium text-[#F6F1E8] hover:bg-[#F6F1E8]/10 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5 text-[#E6B44C]" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </div>

        {/* Compact Mobile Secondary Row */}
        <div className="flex md:hidden items-center justify-between gap-1 border-t border-[#F6F1E8]/15 px-3 py-2 text-[11px] font-medium text-[#F6F1E8] overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveView('explore')}
            className={`px-2 py-1 rounded whitespace-nowrap shrink-0 ${
              activeView === 'explore' ? 'font-semibold text-[#3B1C5A] bg-[#E6B44C]' : ''
            }`}
          >
            Praktisi
          </button>
          <button
            type="button"
            onClick={() => setActiveView('schedule')}
            className={`px-2 py-1 rounded whitespace-nowrap shrink-0 tabular-nums ${
              activeView === 'schedule' ? 'font-semibold text-[#3B1C5A] bg-[#E6B44C]' : ''
            }`}
          >
            Jadwal ({sessions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveView('summary')}
            className={`px-2 py-1 rounded whitespace-nowrap shrink-0 ${
              activeView === 'summary' ? 'font-semibold text-[#3B1C5A] bg-[#E6B44C]' : ''
            }`}
          >
            Summary
          </button>
          <button
            type="button"
            onClick={() => setActiveView('feedback')}
            className={`px-2 py-1 rounded whitespace-nowrap shrink-0 ${
              activeView === 'feedback' ? 'font-semibold text-[#3B1C5A] bg-[#E6B44C]' : ''
            }`}
          >
            Penilaian
          </button>
        </div>
      </header>

      {/* Main Content on Lavender Base */}
      <main className="flex-1">
        {activeView === 'schedule' ? (
          <MyScheduleView
            sessions={sessions}
            mentorsMap={mentorsMap}
            onMarkCompleted={handleMarkCompleted}
            onCancelSession={handleCancelSession}
            onOpenSummary={(session) => setSummarySessionId(session.id)}
            onReceivePractitionerSummary={handleReceivePractitionerSummary}
            onToggleActionItem={handleToggleActionItem}
            onOpenFeedback={(session) => setFeedbackSessionId(session.id)}
            onExploreMentors={() => navigateToDirectory(false)}
          />
        ) : activeView === 'summary' ? (
          <SessionSummaryWorkspace
            sessions={sessions}
            mentorsMap={mentorsMap}
            onOpenSummary={(session) => setSummarySessionId(session.id)}
            onReceivePractitionerSummary={handleReceivePractitionerSummary}
            onToggleActionItem={handleToggleActionItem}
            onMarkCompletedAndSummarize={(session) => {
              handleMarkCompleted(session.id);
            }}
            onExploreMentors={() => navigateToDirectory(false)}
          />
        ) : activeView === 'feedback' ? (
          <FeedbackWorkspace
            sessions={sessions}
            mentorsMap={mentorsMap}
            mentorStatsMap={mentorStatsMap}
            onSubmitReview={handleSubmitReview}
            onMarkCompleted={handleMarkCompleted}
            onExploreMentors={() => navigateToDirectory(false)}
          />
        ) : (
          <>
            {/* Hero Section on Lavender Base */}
            <section className="bg-[#C6B7E2] pt-8 pb-10 lg:pt-12 lg:pb-12">
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left Editorial Proposition */}
                  <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-[#3B1C5A] p-7 sm:p-10">
                    <div>
                      <p className="text-sm font-semibold text-[#E6B44C]">
                        PRactive · Temukan mentor Kehumasan mu
                      </p>
                      <h1 className="mt-3 font-display text-[clamp(2rem,3.8vw,3.1rem)] font-bold leading-[1.14] tracking-tight text-[#F6F1E8] [text-wrap:balance]">
                        Konsultasi kehumasan <span className="text-[#E6B44C]">1-on-1</span> bersama praktisi berpengalaman.
                      </h1>
                      <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F6F1E8]/85">
                        Jembatan belajar praktis untuk mahasiswa ilmu komunikasi, fresh graduate, dan praktisi junior. Bedah studi kasus nyata, strategi media, hingga manajemen krisis bersama 30 praktisi dari PERHUMAS, APPRI, PRSI, IABC Indonesia, IPRA Indonesia, FORHUMAS BUMN, BAKOHUMAS, dan ISKI.
                      </p>

                      <div className="mt-7 flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => navigateToDirectory(true)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#E6B44C] px-5 py-3 text-sm font-semibold text-[#3B1C5A] hover:bg-[#edc062] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B44C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3B1C5A]"
                        >
                          Jelajahi {MENTORS.length} Praktisi
                          <ArrowRight className="h-4 w-4 text-[#3B1C5A]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveView('schedule')}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E6B44C]/40 bg-transparent px-4 py-3 text-sm font-medium text-[#F6F1E8] hover:bg-[#F6F1E8]/10 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Calendar className="h-4 w-4 text-[#E6B44C]" aria-hidden="true" />
                          Jadwal Saya ({upcomingCount} aktif)
                        </button>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#F6F1E8]/15 pt-5 text-xs font-medium text-[#E6B44C]">
                      <span>{MENTORS.length} praktisi · 12 jalur kehumasan</span>
                      <span aria-hidden="true" className="text-[#F6F1E8]/35">·</span>
                      <span>{AFFILIATIONS.length} asosiasi profesi resmi</span>
                      <span aria-hidden="true" className="text-[#F6F1E8]/35">·</span>
                      <span>Session Summary &amp; Rating</span>
                    </div>
                  </div>

                  {/* Right Featured Practitioner Preview Panel */}
                  <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#1E102E]">
                          Cuplikan Praktisi Terverifikasi
                        </h2>
                        <span className="rounded bg-[#3B1C5A] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#E6B44C] tabular-nums">
                          {MENTORS.length} Mentor
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5A4B6C]">
                        Pilih praktisi sesuai bidang sasaran karier Anda dan siapkan brief sebelum sesi dimulai.
                      </p>

                      <div className="mt-4 space-y-3">
                        {MENTORS.slice(0, 3).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setDetailMentor(m)}
                            className="flex w-full items-center gap-3.5 rounded-xl border border-[#3B1C5A]/15 bg-white p-3 text-left hover:border-[#3B1C5A] transition-colors"
                          >
                            <MentorAvatar mentor={m} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-sm font-semibold text-[#1E102E] truncate">
                                  {m.name}
                                </span>
                                <span className="rounded bg-[#3B1C5A] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#E6B44C] shrink-0">
                                  {m.affiliation}
                                </span>
                              </div>
                              <p className="text-xs text-[#5A4B6C] truncate mt-0.5">
                                {m.role} · {m.track}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[#3B1C5A]/15 pt-4 flex items-center justify-between text-xs text-[#5A4B6C]">
                      <span>Buka rangkuman &amp; penilaian sesi</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveView('summary')}
                          className="font-semibold text-[#3B1C5A] hover:underline whitespace-nowrap shrink-0"
                        >
                          Summary
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveView('feedback')}
                          className="font-semibold text-[#3B1C5A] hover:underline whitespace-nowrap shrink-0"
                        >
                          Penilaian
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Directory & Filter Section */}
            <section id="direktori" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-14 pt-2">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-[#3B1C5A] px-6 py-5">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#E6B44C]">
                    Eksplorasi Praktisi Kehumasan
                  </h2>
                  <p className="mt-1 text-sm text-[#F6F1E8]/85">
                    Saring {MENTORS.length} mentor dari 12 jalur spesialisasi kehumasan, afiliasi profesi, serta mode konsultasi.
                  </p>
                </div>
                <div className="self-start md:self-auto rounded-lg bg-[#F6F1E8]/10 px-3.5 py-2 text-xs font-medium text-[#F6F1E8] tabular-nums whitespace-nowrap shrink-0">
                  Menampilkan <span className="font-bold text-[#E6B44C]">{filteredMentors.length}</span> dari{' '}
                  <span className="font-bold text-[#E6B44C]">{MENTORS.length}</span> praktisi
                </div>
              </div>

              {/* Filter Control Panel */}
              <div className="mt-5 rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* Search Input */}
                  <div className="md:col-span-5 relative">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A4B6C]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari nama, instansi, kota, atau topik PR..."
                      aria-label="Cari praktisi kehumasan"
                      className="w-full rounded-lg border border-[#3B1C5A]/20 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#1E102E] placeholder:text-[#5A4B6C]/60 focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                    />
                  </div>

                  {/* Track Select */}
                  <div className="md:col-span-3">
                    <select
                      value={selectedTrack}
                      onChange={(e) => setSelectedTrack(e.target.value as PrTrack | 'Semua')}
                      aria-label="Filter spesialisasi jalur kehumasan"
                      className="w-full rounded-lg border border-[#3B1C5A]/20 bg-white px-3 py-2.5 text-sm text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                    >
                      <option value="Semua">Semua Jalur (12 Bidang)</option>
                      {PR_TRACKS.map((track) => (
                        <option key={track} value={track}>
                          {track}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Affiliation Filter */}
                  <div className="md:col-span-2">
                    <select
                      value={selectedAffiliation}
                      onChange={(e) =>
                        setSelectedAffiliation(e.target.value as Affiliation | 'Semua')
                      }
                      aria-label="Filter afiliasi organisasi"
                      className="w-full rounded-lg border border-[#3B1C5A]/20 bg-white px-3 py-2.5 text-sm text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                    >
                      <option value="Semua">Semua Afiliasi</option>
                      {AFFILIATIONS.map((aff) => (
                        <option key={aff} value={aff}>
                          {aff}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Mode Filter */}
                  <div className="md:col-span-2">
                    <select
                      value={selectedMode}
                      onChange={(e) =>
                        setSelectedMode(e.target.value as SessionModeAvailability | 'Semua')
                      }
                      aria-label="Filter mode sesi"
                      className="w-full rounded-lg border border-[#3B1C5A]/20 bg-white px-3 py-2.5 text-sm text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                    >
                      <option value="Semua">Semua Mode</option>
                      {SESSION_MODES.map((mode) => (
                        <option key={mode} value={mode}>
                          {mode}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Interactive Track Filter Buttons */}
                <div className="flex items-start gap-3 border-t border-[#3B1C5A]/10 pt-3.5">
                  <div className="hidden sm:flex items-center gap-1.5 pt-1 text-xs font-medium text-[#5A4B6C] shrink-0">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                    <span>Jalur:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => setSelectedTrack('Semua')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selectedTrack === 'Semua'
                          ? 'bg-[#3B1C5A] text-[#E6B44C]'
                          : 'bg-[#C6B7E2]/55 text-[#1E102E] hover:bg-[#C6B7E2]/80'
                      }`}
                    >
                      Semua
                    </button>
                    {PR_TRACKS.map((track) => (
                      <button
                        key={track}
                        type="button"
                        onClick={() =>
                          setSelectedTrack((prev) => (prev === track ? 'Semua' : track))
                        }
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selectedTrack === track
                            ? 'bg-[#3B1C5A] text-[#E6B44C]'
                            : 'bg-[#C6B7E2]/55 text-[#1E102E] hover:bg-[#C6B7E2]/80'
                        }`}
                      >
                        {track}
                      </button>
                    ))}
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-[#3B1C5A] hover:bg-[#C6B7E2]/55 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Reset
                    </button>
                  )}
                </div>

                {/* Quick Interactive Affiliation Filter Strip */}
                <div className="flex items-start gap-3 border-t border-[#3B1C5A]/10 pt-3">
                  <div className="hidden sm:flex items-center gap-1.5 pt-1 text-xs font-medium text-[#5A4B6C] shrink-0">
                    <span>Asosiasi:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => setSelectedAffiliation('Semua')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selectedAffiliation === 'Semua'
                          ? 'bg-[#3B1C5A] text-[#E6B44C]'
                          : 'bg-white border border-[#3B1C5A]/15 text-[#1E102E] hover:bg-[#C6B7E2]/45'
                      }`}
                    >
                      Semua Asosiasi
                    </button>
                    {AFFILIATIONS.map((aff) => (
                      <button
                        key={aff}
                        type="button"
                        onClick={() =>
                          setSelectedAffiliation((prev) => (prev === aff ? 'Semua' : aff))
                        }
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selectedAffiliation === aff
                            ? 'bg-[#3B1C5A] text-[#E6B44C]'
                            : 'bg-white border border-[#3B1C5A]/15 text-[#1E102E] hover:bg-[#C6B7E2]/45'
                        }`}
                      >
                        {aff}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mentor Grid */}
              {filteredMentors.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-12 text-center">
                  <h3 className="font-display text-lg font-semibold text-[#1E102E]">
                    Tidak ada praktisi yang cocok dengan filter Anda
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5A4B6C]">
                    Coba ubah kata kunci pencarian atau reset filter jalur, afiliasi, dan mode sesi.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#3B1C5A] px-4 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Tampilkan Semua {MENTORS.length} Praktisi
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMentors.map((mentor) => {
                    const stats = mentorStatsMap[mentor.id];
                    return (
                      <MentorCard
                        key={mentor.id}
                        mentor={mentor}
                        rating={stats?.rating ?? mentor.baseRating}
                        reviewCount={stats?.reviewCount ?? mentor.baseReviewCount}
                        onViewDetail={(m) => setDetailMentor(m)}
                        onBookSession={(m) => setBookingTarget({ mentor: m })}
                      />
                    );
                  })}
                </div>
              )}
            </section>

            {/* Direct Preview of Session Summary & Post-Session Evaluation on Explore Page */}
            <section id="ringkasan-evaluasi" className="border-t border-[#3B1C5A]/15 bg-[#F6F1E8]">
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
                <div className="max-w-2xl">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E102E]">
                    Session Summary &amp; Penilaian Pasca-Sesi
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A4B6C]">
                    Setiap konsultasi di PRactive dilanjutkan dengan pencatatan arahan strategis serta evaluasi bintang 1–5 untuk menjaga mutu mentoring.
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Card 1: Session Summary Live Preview */}
                  <div className="flex flex-col justify-between rounded-2xl border border-[#3B1C5A]/15 bg-white p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded bg-[#3B1C5A] px-2.5 py-1 text-xs font-semibold text-[#E6B44C]">
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          Session Summary
                        </span>
                        {sampleSummarySession && (
                          <span className="font-mono text-xs text-[#5A4B6C] tabular-nums">
                            {sampleSummarySession.date}
                          </span>
                        )}
                      </div>

                      {sampleSummarySession && sampleSummaryMentor && sampleSummarySession.summary ? (
                        <div className="mt-4">
                          <h3 className="font-display text-lg font-bold text-[#1E102E]">
                            {sampleSummarySession.topic}
                          </h3>
                          <p className="text-xs text-[#5A4B6C] mt-0.5">
                            Disusun oleh Praktisi: <span className="font-semibold text-[#3B1C5A]">{sampleSummaryMentor.name}</span> ({sampleSummaryMentor.organization})
                          </p>
                          <div className="mt-3 rounded-xl bg-[#F6F1E8] p-4 space-y-2 text-xs text-[#1E102E]">
                            <p className="font-semibold text-[#3B1C5A]">Poin Arahan dari Praktisi:</p>
                            <p className="leading-relaxed">
                              1. {sampleSummarySession.summary.guidancePoints[0]}
                            </p>
                            <p className="font-semibold text-[#3B1C5A] pt-1">Rekomendasi Strategi PR:</p>
                            <p className="leading-relaxed line-clamp-2">
                              {sampleSummarySession.summary.strategyRecommendation}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-4 text-sm text-[#5A4B6C]">
                          Setelah sesi selesai, praktisi mengirimkan arahan, strategi PR, dan action items tindak lanjut yang dapat Anda buka kapan saja.
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#3B1C5A]/10 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveView('summary')}
                        className="rounded-lg bg-[#3B1C5A] px-4 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors"
                      >
                        Buka Workspace Session Summary →
                      </button>
                      {sampleSummarySession && (
                        <button
                          type="button"
                          onClick={() => setSummarySessionId(sampleSummarySession.id)}
                          className="text-xs font-semibold text-[#3B1C5A] hover:underline"
                        >
                          Lihat &amp; Tambah Catatan
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card 2: Post-Session Feedback Live Preview */}
                  <div className="flex flex-col justify-between rounded-2xl border border-[#3B1C5A]/15 bg-white p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded bg-[#3B1C5A] px-2.5 py-1 text-xs font-semibold text-[#E6B44C]">
                          <Star className="h-3.5 w-3.5 fill-[#E6B44C]" aria-hidden="true" />
                          Penilaian &amp; Feedback
                        </span>
                        {completedUnreviewedCount > 0 && (
                          <span className="text-xs font-semibold text-[#3B1C5A] tabular-nums">
                            {completedUnreviewedCount} sesi menunggu penilaian
                          </span>
                        )}
                      </div>

                      {sampleReviewSession && sampleReviewMentor && sampleReviewSession.review ? (
                        <div className="mt-4">
                          <h3 className="font-display text-lg font-bold text-[#1E102E]">
                            Ulasan untuk {sampleReviewMentor.name}
                          </h3>
                          <p className="text-xs text-[#5A4B6C] mt-0.5">
                            Skor Profil Terkini:{' '}
                            <span className="font-semibold text-[#1E102E] tabular-nums">
                              {(mentorStatsMap[sampleReviewMentor.id]?.rating ?? sampleReviewMentor.baseRating).toFixed(1)} / 5.0
                            </span>{' '}
                            ({mentorStatsMap[sampleReviewMentor.id]?.reviewCount} ulasan)
                          </p>
                          <div className="mt-3 rounded-xl bg-[#F6F1E8] p-4 space-y-2 text-xs text-[#1E102E]">
                            <div className="flex items-center gap-1.5 font-semibold">
                              <Star className="h-3.5 w-3.5 fill-[#E6B44C] text-[#E6B44C]" />
                              <span>{sampleReviewSession.review.rating}.0</span>
                              <span className="text-[#5A4B6C]">·</span>
                              <span className="text-[#3B1C5A]">
                                {sampleReviewSession.review.tags.join(' · ')}
                              </span>
                            </div>
                            <p className="leading-relaxed italic text-[#423552]">
                              “{sampleReviewSession.review.comment}”
                            </p>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#3B1C5A]/10 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveView('feedback')}
                        className="rounded-lg bg-[#3B1C5A] px-4 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors"
                      >
                        Beri Penilaian &amp; Ulasan →
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveView('schedule')}
                        className="text-xs font-semibold text-[#3B1C5A] hover:underline"
                      >
                        Lihat Jadwal Saya
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Affiliation Section (Lavender Base with Deep Purple header strip) */}
            <section id="afiliasi-profesi" className="border-t border-[#3B1C5A]/15 bg-[#C6B7E2]">
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
                <div className="rounded-2xl bg-[#3B1C5A] px-6 py-5">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#E6B44C]">
                    Jejaring {AFFILIATIONS.length} Asosiasi &amp; Organisasi Kehumasan
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#F6F1E8]/85">
                    Seluruh {MENTORS.length} praktisi di PRactive berasal dari berbagai kota di Indonesia dan terafiliasi aktif dengan {AFFILIATIONS.length} organisasi profesi kehumasan nasional maupun internasional. Klik salah satu asosiasi untuk menyaring praktisi terkait.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[
                    {
                      code: 'PERHUMAS' as Affiliation,
                      full: 'Perhimpunan Hubungan Masyarakat Indonesia',
                      focus:
                        'Praktisi humas korporasi, kebijakan publik, CSR berkelanjutan, dan reputasi lembaga nasional.',
                      count: MENTORS.filter((m) => m.affiliation === 'PERHUMAS').length,
                    },
                    {
                      code: 'APPRI' as Affiliation,
                      full: 'Asosiasi Perusahaan Public Relations Indonesia',
                      focus:
                        'Konsultan agensi PR strategis, kampanye terintegrasi, Digital PR, dan komunikasi startup.',
                      count: MENTORS.filter((m) => m.affiliation === 'APPRI').length,
                    },
                    {
                      code: 'PRSI' as Affiliation,
                      full: 'Public Relations Society of Indonesia',
                      focus:
                        'Spesialis manajemen krisis, public affairs lintas regulasi, media relations, dan tech PR.',
                      count: MENTORS.filter((m) => m.affiliation === 'PRSI').length,
                    },
                    {
                      code: 'FORHUMAS BUMN' as Affiliation,
                      full: 'Forum Komunikasi & Kehumasan BUMN',
                      focus:
                        'Praktisi humas holding dan anak usaha BUMN dari sektor energi, perbankan, telekomunikasi, hingga pelabuhan.',
                      count: MENTORS.filter((m) => m.affiliation === 'FORHUMAS BUMN').length,
                    },
                    {
                      code: 'BAKOHUMAS' as Affiliation,
                      full: 'Badan Koordinasi Humas Pemerintah',
                      focus:
                        'Pranata humas kementerian dan pemda, pengelolaan PPID, diseminasi kebijakan, serta keprotokolan.',
                      count: MENTORS.filter((m) => m.affiliation === 'BAKOHUMAS').length,
                    },
                    {
                      code: 'IABC Indonesia' as Affiliation,
                      full: 'International Association of Business Communicators',
                      focus:
                        'Jejaring global komunikator bisnis dengan fokus komunikasi internal, employer branding, dan ESG.',
                      count: MENTORS.filter((m) => m.affiliation === 'IABC Indonesia').length,
                    },
                    {
                      code: 'IPRA Indonesia' as Affiliation,
                      full: 'International Public Relations Association',
                      focus:
                        'Praktisi PR berstandar internasional untuk manajemen isu lintas negara dan media relations global.',
                      count: MENTORS.filter((m) => m.affiliation === 'IPRA Indonesia').length,
                    },
                    {
                      code: 'ISKI' as Affiliation,
                      full: 'Ikatan Sarjana Komunikasi Indonesia',
                      focus:
                        'Akademisi-praktisi komunikasi untuk riset opini publik, public affairs, dan perencanaan kampanye berbasis riset.',
                      count: MENTORS.filter((m) => m.affiliation === 'ISKI').length,
                    },
                  ].map((org) => (
                    <div
                      key={org.code}
                      className="flex flex-col justify-between rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-[#3B1C5A] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#E6B44C] whitespace-nowrap shrink-0">
                            {org.code}
                          </span>
                          <span className="text-xs text-[#5A4B6C] tabular-nums whitespace-nowrap shrink-0">
                            {org.count} praktisi
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-sm font-bold text-[#1E102E] leading-snug">
                          {org.full}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#423552]">
                          {org.focus}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAffiliation(org.code);
                          navigateToDirectory(false);
                        }}
                        className="mt-4 self-start rounded-lg bg-[#3B1C5A] px-3 py-1.5 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors"
                      >
                        Lihat praktisi →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E6B44C]/25 bg-[#3B1C5A]">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-8 text-xs text-[#F6F1E8]/80">
          <div>
            <span className="font-display text-sm font-bold text-[#E6B44C]">PRactive</span>
            <span className="mx-2 text-[#F6F1E8]/35">·</span>
            <span>Temukan mentor Kehumasan mu</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigateToDirectory(false)}
              className="hover:text-[#E6B44C] transition-colors"
            >
              Eksplorasi Praktisi
            </button>
            <button
              type="button"
              onClick={() => setActiveView('schedule')}
              className="hover:text-[#E6B44C] transition-colors"
            >
              Jadwal Saya
            </button>
            <button
              type="button"
              onClick={() => setActiveView('summary')}
              className="hover:text-[#E6B44C] transition-colors"
            >
              Session Summary
            </button>
            <button
              type="button"
              onClick={() => setActiveView('feedback')}
              className="hover:text-[#E6B44C] transition-colors"
            >
              Penilaian &amp; Ulasan
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <MentorDetailModal
        mentor={detailMentor}
        rating={
          detailMentor
            ? mentorStatsMap[detailMentor.id]?.rating ?? detailMentor.baseRating
            : 5
        }
        reviewCount={
          detailMentor
            ? mentorStatsMap[detailMentor.id]?.reviewCount ?? detailMentor.baseReviewCount
            : 0
        }
        reviews={detailMentor ? mentorStatsMap[detailMentor.id]?.reviews ?? [] : []}
        onClose={() => setDetailMentor(null)}
        onBook={(mentor, topic) => {
          setDetailMentor(null);
          setBookingTarget({ mentor, topic });
        }}
      />

      <BookingModal
        mentor={bookingTarget?.mentor || null}
        initialTopic={bookingTarget?.topic}
        defaultMenteeName={authUser.name}
        defaultMenteeStage={authUser.stage}
        onClose={() => setBookingTarget(null)}
        onConfirmBooking={handleConfirmBooking}
      />

      <SessionSummaryModal
        session={activeSummarySession}
        mentor={activeSummarySession ? mentorsMap[activeSummarySession.mentorId] || null : null}
        onClose={() => setSummarySessionId(null)}
        onSaveSummary={handleSaveSummary}
      />

      <FeedbackModal
        session={activeFeedbackSession}
        mentor={activeFeedbackSession ? mentorsMap[activeFeedbackSession.mentorId] || null : null}
        onClose={() => setFeedbackSessionId(null)}
        onSubmitReview={handleSubmitReview}
      />

      {/* Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-md items-start gap-3 rounded-xl border border-[#E6B44C]/50 bg-[#3B1C5A] px-4 py-3.5 text-xs text-[#F6F1E8] shadow-lg"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E6B44C]" aria-hidden="true" />
          <div className="flex-1">
            <p className="leading-relaxed">{toast.message}</p>
            {toast.showScheduleLink && (
              <button
                type="button"
                onClick={() => {
                  setActiveView('schedule');
                  setToast(null);
                }}
                className="mt-1.5 font-semibold text-[#E6B44C] hover:underline"
              >
                Lihat di Jadwal Saya →
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="rounded p-0.5 text-[#E6B44C] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
