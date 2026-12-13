import { BookingSession } from '../types';

export const INITIAL_SESSIONS: BookingSession[] = [
  {
    id: 'ses-seed-1',
    mentorId: 'mentor-5',
    menteeName: 'Safina Arrahmah',
    menteeStage: 'Mahasiswa Komunikasi',
    topic: 'Bedah Pitch Deck & Proposal Kampanye PR',
    date: '2026-12-17',
    timeSlot: '15:30 WIB',
    mode: 'Online',
    location: 'Google Meet (Tautan PRactive Room #PR-504)',
    brief:
      'Sedang menyiapkan proposal kampanye komunikasi publik untuk kompetisi PR tingkat nasional. Membutuhkan masukan pada penentuan insight audiens dan penyusunan metrik evaluasi agar tidak berhenti di angka AVE.',
    status: 'upcoming',
    createdAt: '2026-12-12T10:00:00Z',
  },
  {
    id: 'ses-seed-2',
    mentorId: 'mentor-3',
    menteeName: 'Safina Arrahmah',
    menteeStage: 'Mahasiswa Komunikasi',
    topic: 'Menulis Press Release yang Layak Muat',
    date: '2026-12-08',
    timeSlot: '17:00 WIB',
    mode: 'Offline',
    location: 'Area SCBD / Senopati, Jakarta Selatan',
    brief:
      'Ingin mereview 2 draf siaran pers untuk portofolio magang Media Relations sekaligus belajar cara melakukan follow-up yang sopan ke jurnalis desk ekonomi.',
    status: 'completed',
    createdAt: '2026-12-04T09:15:00Z',
  },
  {
    id: 'ses-seed-3',
    mentorId: 'mentor-6',
    menteeName: 'Safina Arrahmah',
    menteeStage: 'Fresh Graduate',
    topic: 'Simulasi Penyusunan Holding Statement Krisis',
    date: '2026-11-29',
    timeSlot: '14:00 WIB',
    mode: 'Online',
    location: 'Google Meet (Tautan PRactive Room #PR-219)',
    brief:
      'Mempelajari langkah 60 menit pertama ketika terjadi keluhan layanan yang viral di media sosial sebelum fakta internal terverifikasi sepenuhnya.',
    status: 'completed',
    summary: {
      authoredBy: 'Ratna Kusuma, S.Sos., MIPR (Crisis & Issue Lead)',
      authorRole: 'practitioner',
      guidancePoints: [
        'Pisahkan komunikasi empati publik dengan investigasi teknis internal—jangan menunggu investigasi rampung 100% baru bersuara.',
        'Gunakan prinsip 3C pada holding statement: Concern (empati), Commitment (komitmen penanganan), dan Channel (kanal resmi pembaruan).',
        'Tetapkan satu juru bicara tunggal dan selaraskan FAQ tim customer service sebelum rilis dipublikasikan.',
      ],
      strategyRecommendation:
        'Terapkan kerangka Respons 2 Jam Pertama berbasis kategori isu (Tier 1–3). Untuk isu viral layanan, fokus pada pengakuan kendala secara terbuka tanpa spekulasi penyebab, lalu kunci jadwal pembaruan berkala setiap 4 jam di kanal resmi.',
      actionItems: [
        {
          id: 'act-1',
          text: 'Susun template holding statement 150 kata untuk 3 skenario isu utama perusahaan.',
          done: true,
          targetDate: '2026-12-03',
        },
        {
          id: 'act-2',
          text: 'Buat matriks eskalasi kontak cepat antara tim PR, Legal, dan Operasional.',
          done: false,
          targetDate: '2026-12-18',
        },
      ],
      updatedAt: '2026-11-29T15:10:00Z',
    },
    review: {
      id: 'rev-seed-3',
      reviewerName: 'Safina Arrahmah',
      reviewerStage: 'Fresh Graduate',
      rating: 5,
      tags: ['Strategi Tajam', 'Studi Kasus Relevan', 'Praktis & Aplikatif'],
      comment:
        'Sesi simulasi bersama Ibu Ratna sangat terstruktur. Kerangka 3C untuk holding statement langsung saya masukkan ke studi kasus portofolio.',
      createdAt: '2026-11-29',
    },
    createdAt: '2026-11-26T08:00:00Z',
  },
];
