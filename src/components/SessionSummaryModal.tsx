import { CheckSquare, Plus, Sparkles, Square, Trash2, UserCheck, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { createPractitionerSummary } from '../data/practitionerSummaryTemplates';
import { ActionItem, BookingSession, MentorProfile, SessionSummary } from '../types';

interface SessionSummaryModalProps {
  session: BookingSession | null;
  mentor: MentorProfile | null;
  onClose: () => void;
  onSaveSummary: (sessionId: string, summary: SessionSummary) => void;
}

export function SessionSummaryModal({
  session,
  mentor,
  onClose,
  onSaveSummary,
}: SessionSummaryModalProps) {
  const [authorRole, setAuthorRole] = useState<'practitioner' | 'mentee'>('practitioner');
  const [guidancePoints, setGuidancePoints] = useState<string[]>(['']);
  const [strategyRecommendation, setStrategyRecommendation] = useState('');
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [menteeNote, setMenteeNote] = useState('');
  const [newActionText, setNewActionText] = useState('');
  const [newActionDate, setNewActionDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!session) return;
    if (session.summary) {
      setAuthorRole(session.summary.authorRole ?? 'practitioner');
      setGuidancePoints(
        session.summary.guidancePoints.length > 0 ? session.summary.guidancePoints : ['']
      );
      setStrategyRecommendation(session.summary.strategyRecommendation);
      setActionItems(session.summary.actionItems);
      setMenteeNote(session.summary.menteeNote ?? '');
    } else {
      setAuthorRole('practitioner');
      setGuidancePoints(['', '']);
      setStrategyRecommendation('');
      setActionItems([]);
      setMenteeNote('');
    }
    setNewActionText('');
    setNewActionDate('');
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

  const handleLoadPractitionerDraft = () => {
    const generated = createPractitionerSummary(mentor, session);
    setAuthorRole('practitioner');
    setGuidancePoints(generated.guidancePoints);
    setStrategyRecommendation(generated.strategyRecommendation);
    setActionItems(generated.actionItems);
    setErrorMsg('');
  };

  const handlePointChange = (index: number, value: string) => {
    setGuidancePoints((prev) => prev.map((pt, i) => (i === index ? value : pt)));
  };

  const handleAddPoint = () => {
    setGuidancePoints((prev) => [...prev, '']);
  };

  const handleRemovePoint = (index: number) => {
    setGuidancePoints((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : ['']));
  };

  const handleAddActionItem = () => {
    if (!newActionText.trim()) return;
    setActionItems((prev) => [
      ...prev,
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: newActionText.trim(),
        done: false,
        targetDate: newActionDate || undefined,
      },
    ]);
    setNewActionText('');
    setNewActionDate('');
  };

  const handleToggleAction = (id: string) => {
    setActionItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleRemoveAction = (id: string) => {
    setActionItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedPoints = guidancePoints.map((p) => p.trim()).filter(Boolean);
    if (cleanedPoints.length === 0) {
      setErrorMsg('Tuliskan minimal 1 poin arahan dari praktisi.');
      return;
    }
    if (!strategyRecommendation.trim()) {
      setErrorMsg('Tuliskan rekomendasi strategi PR dari hasil diskusi sesi.');
      return;
    }

    onSaveSummary(session.id, {
      authoredBy:
        authorRole === 'practitioner'
          ? `${mentor.name} (${mentor.role})`
          : `${session.menteeName} (Catatan dari Sesi bersama ${mentor.name})`,
      authorRole,
      guidancePoints: cleanedPoints,
      strategyRecommendation: strategyRecommendation.trim(),
      actionItems,
      menteeNote: menteeNote.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#221530]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C6B7E2]/70 bg-white p-6 md:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup rangkuman sesi"
          className="absolute right-5 top-5 rounded-lg p-2 text-[#5D526B] hover:bg-[#F6F1E8] hover:text-[#3B1C5A] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-10">
          <p className="text-xs font-semibold text-[#3B1C5A]">Session Summary</p>
          <h2 id="summary-modal-title" className="mt-1 font-display text-2xl font-bold text-[#221530]">
            Rangkuman Pembahasan Sesi
          </h2>
          <p className="mt-1 text-sm text-[#5D526B]">
            {mentor.name} ({mentor.organization}) ·{' '}
            <span className="font-mono text-xs tabular-nums">{session.date}</span>
          </p>
          <p className="mt-1 text-xs font-medium text-[#3B1C5A]">Topik: {session.topic}</p>
        </div>

        {/* Authorship Banner & Quick Load from Practitioner */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B1C5A]">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Sumber Penyusun Rangkuman
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAuthorRole('practitioner')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  authorRole === 'practitioner'
                    ? 'bg-[#3B1C5A] text-[#E6B44C]'
                    : 'bg-white text-[#423552] border border-[#3B1C5A]/15 hover:bg-[#C6B7E2]/30'
                }`}
              >
                Dikirim Praktisi ({mentor.name.split(',')[0]})
              </button>
              <button
                type="button"
                onClick={() => setAuthorRole('mentee')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  authorRole === 'mentee'
                    ? 'bg-[#3B1C5A] text-[#E6B44C]'
                    : 'bg-white text-[#423552] border border-[#3B1C5A]/15 hover:bg-[#C6B7E2]/30'
                }`}
              >
                Catatan Mentee dari Arahan Praktisi
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLoadPractitionerDraft}
            className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-lg bg-[#3B1C5A] px-3.5 py-2 text-xs font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Muat Rangkuman Praktisi
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* 1. Poin Arahan Praktisi */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#221530]">
                1. Poin Arahan Praktisi
              </label>
              <button
                type="button"
                onClick={handleAddPoint}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-[#3B1C5A] hover:bg-[#C6B7E2]/25 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Poin
              </button>
            </div>
            <div className="mt-2 space-y-2.5">
              {guidancePoints.map((point, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="mt-2.5 font-mono text-xs font-medium text-[#5D526B] w-5 shrink-0 tabular-nums">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <input
                    type="text"
                    value={point}
                    onChange={(e) => handlePointChange(index, e.target.value)}
                    placeholder="Contoh: Fokuskan lead siaran pers pada dampak langsung bagi konsumen..."
                    className="flex-1 rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2 text-sm text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                  />
                  {guidancePoints.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePoint(index)}
                      aria-label={`Hapus poin ${index + 1}`}
                      className="mt-1.5 rounded-lg p-1.5 text-[#5D526B] hover:bg-[#F6F1E8] hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 2. Rekomendasi Strategi PR */}
          <div>
            <label
              htmlFor="strategy-recommendation"
              className="block text-xs font-semibold text-[#221530]"
            >
              2. Rekomendasi Strategi PR
            </label>
            <p className="mt-0.5 text-xs text-[#5D526B]">
              Kerangka kerja, positioning pesan, atau pendekatan media/stakeholder yang direkomendasikan oleh praktisi.
            </p>
            <textarea
              id="strategy-recommendation"
              rows={4}
              value={strategyRecommendation}
              onChange={(e) => setStrategyRecommendation(e.target.value)}
              placeholder="Contoh: Gunakan pendekatan media tiering (Tier 1 bisnis untuk angle korporasi, media komunitas untuk edukasi audiens) disertai metrik share of voice..."
              className="mt-2 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
            />
          </div>

          {/* 3. Action Items Tindak Lanjut */}
          <div>
            <label className="block text-xs font-semibold text-[#221530]">
              3. Action Items Tindak Lanjut
            </label>
            <p className="mt-0.5 text-xs text-[#5D526B]">
              Langkah konkret tindak lanjut dari praktisi yang dapat Anda pantau dan centang progresnya kapan saja.
            </p>

            {actionItems.length > 0 && (
              <ul className="mt-3 space-y-2">
                {actionItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-[#C6B7E2]/60 bg-[#F6F1E8]/75 px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleAction(item.id)}
                      className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                    >
                      {item.done ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#3B1C5A]" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#5D526B]" />
                      )}
                      <div>
                        <p
                          className={`text-sm ${
                            item.done ? 'line-through text-[#5D526B]' : 'text-[#221530]'
                          }`}
                        >
                          {item.text}
                        </p>
                        {item.targetDate && (
                          <p className="text-[11px] font-mono tabular-nums text-[#5D526B] mt-0.5">
                            Target: {item.targetDate}
                          </p>
                        )}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveAction(item.id)}
                      aria-label="Hapus action item"
                      className="rounded p-1 text-[#5D526B] hover:bg-[#C6B7E2]/30 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newActionText}
                onChange={(e) => setNewActionText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddActionItem();
                  }
                }}
                placeholder="Tambah tindak lanjut baru..."
                className="flex-1 rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2 text-sm text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
              />
              <input
                type="date"
                value={newActionDate}
                onChange={(e) => setNewActionDate(e.target.value)}
                aria-label="Target tanggal tindak lanjut"
                className="rounded-lg border border-[#C6B7E2] bg-white px-3 py-2 text-xs font-mono tabular-nums text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
              />
              <button
                type="button"
                onClick={handleAddActionItem}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#C6B7E2] bg-[#F6F1E8] px-3.5 py-2 text-xs font-medium text-[#3B1C5A] hover:bg-[#C6B7E2]/30 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah
              </button>
            </div>
          </div>

          {/* 4. Catatan Tambahan Mentee (Opsional) */}
          <div>
            <label htmlFor="mentee-note" className="block text-xs font-semibold text-[#221530]">
              4. Catatan Tambahan Anda (Opsional)
            </label>
            <p className="mt-0.5 text-xs text-[#5D526B]">
              Tambahkan pengingat pribadi atau refleksi Anda dari arahan praktisi di atas.
            </p>
            <textarea
              id="mentee-note"
              rows={2}
              value={menteeNote}
              onChange={(e) => setMenteeNote(e.target.value)}
              placeholder="Contoh: Pastikan draf lampiran data dikirim ke editor sebelum Kamis..."
              className="mt-2 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2 text-sm leading-relaxed text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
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
              Tutup
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3B1C5A] px-5 py-2.5 text-sm font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A] focus-visible:ring-offset-2"
            >
              Simpan Session Summary
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
