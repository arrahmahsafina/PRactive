import { BookingSession, MentorProfile, PrTrack, SessionSummary } from '../types';

const TRACK_SUMMARIES: Record<
  PrTrack,
  {
    points: [string, string, string];
    strategy: string;
    actions: [string, string];
  }
> = {
  'Humas Government': {
    points: [
      'Pastikan pesan utama kebijakan publik diterjemahkan ke bahasa warga yang konkret (dampak langsung, syarat, dan jadwal pelaksanaan) sebelum masuk ke format rilis formal.',
      'Petakan kanal diseminasi berjenjang: portal resmi instansi sebagai rujukan utama, infografis ringkas untuk media sosial pemerintah, serta siaran pers ringkas untuk media daerah.',
      'Siapkan dokumen Q&A lintas unit teknis agar juru bicara tidak memberikan angka atau pernyataan yang berbeda saat wawancara.',
    ],
    strategy:
      'Gunakan pendekatan Komunikasi Kebijakan Berbasis Empati Warga: dahulukan penjelasan manfaat nyata program dan kanal pengaduan resmi, lalu ikat seluruh unit kerja dengan satu narasi induk (single narrative matrix).',
    actions: [
      'Susun matriks pesan utama & FAQ 1 halaman untuk topik kebijakan yang dikonsultasikan.',
      'Uji keterbacaan draf siaran pers dengan 3 pembaca non-teknis sebelum diajukan ke pimpinan.',
    ],
  },
  'Humas BUMN': {
    points: [
      'Seimbangkan narasi kontribusi korporasi bagi publik dengan capaian kinerja operasional yang terukur secara objektif.',
      'Selaraskan pesan komunikasi dengan agenda kementerian pembina dan sensitivitas pemangku kepentingan di daerah operasi.',
      'Hindari klaim berlebihan; gunakan data layanan, jumlah penerima manfaat, dan bukti lapangan yang terverifikasi.',
    ],
    strategy:
      'Terapkan strategi Dual-Layer Corporate Messaging yang memadukan kredibilitas tata kelola BUMN dengan cerita dampak sosial di masyarakat secara konsisten di kanal media massa dan digital korporasi.',
    actions: [
      'Lengkapi draf materi komunikasi dengan 3 indikator dampak terukur yang sudah terverifikasi.',
      'Buat daftar pemangku kepentingan prioritas (regulator, media, komunitas) beserta sudut pesan masing-masing.',
    ],
  },
  'Media Relations': {
    points: [
      'Letakkan nilai berita (news value: dampak, kebaruan, atau relevansi tren industri) di paragraf pertama alih-alih pembukaan seremonial.',
      'Sesuaikan sudut pitching per desk jurnalis—desk ekonomi membutuhkan data dan proyeksi bisnis, sedangkan desk gaya hidup butuh cerita manusia.',
      'Lakukan follow-up singkat via pesan profesional maksimal 1 kali disertai penawaran narasumber atau data eksklusif yang relevan.',
    ],
    strategy:
      'Jalankan Targeted Media Tiering & Angle Customization: bedakan angle untuk media Tier 1 bisnis, media industri khusus, dan media komunitas agar tingkat pemuatan organik meningkat tanpa bergantung pada advertorial.',
    actions: [
      'Revisi paragraf pembuka (lead) siaran pers agar langsung menyoroti angka/fakta paling bernilai berita.',
      'Susun daftar 10 jurnalis relevan beserta angle spesifik dan jadwal pengiriman pitch.',
    ],
  },
  'Corporate PR': {
    points: [
      'Bangun narasi reputasi korporasi jangka panjang yang konsisten antara ucapan pimpinan, pengalaman pelanggan, dan perilaku organisasi.',
      'Siapkan key messages eksekutif berbasis pilar reputasi perusahaan (inovasi, tata kelola, dan kontribusi sosial).',
      'Ukur keberhasilan komunikasi melampaui volume kliping dengan memantau sentimen pesan utama dan persepsi pemangku kepentingan.',
    ],
    strategy:
      'Fokus pada Reputation Architecture berbasis bukti nyata: selaraskan pesan CEO/juru bicara dengan laporan kinerja tahunan serta bukti operasional agar kepercayaan publik bertahan dalam jangka panjang.',
    actions: [
      'Petakan 3 pilar reputasi utama organisasi lengkap dengan bukti pendukung (proof points).',
      'Siapkan ringkasan briefing eksekutif (1 halaman) sebelum agenda wawancara media berikutnya.',
    ],
  },
  'PR Agency & Strategy': {
    points: [
      'Mulai proposal kampanye dari insight masalah perilaku audiens, bukan langsung melompat ke daftar taktik atau aktivasi media.',
      'Rumuskan Big Idea yang cukup tajam untuk hidup lintas kanal (earned media, digital, komunitas, dan aktivasi lapangan).',
      'Gunakan metrik evaluasi berstandar AMEC (Outputs, Outtakes, Outcomes, Impact) agar proposal jauh lebih kredibel dibanding sekadar AVE.',
    ],
    strategy:
      'Terapkan kerangka PESO Model (Paid, Earned, Shared, Owned) yang terintegrasi dari satu riset insight audiens sehingga setiap kanal punya peran terukur menuju perubahan persepsi atau aksi nyata.',
    actions: [
      'Perbaiki slide Problem & Audience Insight pada pitch deck agar terhubung langsung dengan objektif PR.',
      'Ganti metrik AVE pada deck dengan tabel KPI Output–Outcome yang realistis untuk 3 bulan kampanye.',
    ],
  },
  'Crisis & Issue Management': {
    points: [
      'Pisahkan komunikasi empati publik dengan investigasi teknis internal—jangan menunggu investigasi rampung 100% baru bersuara.',
      'Gunakan prinsip 3C pada holding statement: Concern (empati), Commitment (komitmen penanganan), dan Channel (kanal resmi pembaruan).',
      'Tetapkan satu juru bicara tunggal dan selaraskan FAQ tim layanan pelanggan sebelum pernyataan resmi dipublikasikan.',
    ],
    strategy:
      'Terapkan kerangka Respons 2 Jam Pertama berbasis level isu (Tier 1–3). Fokus pada pengakuan kendala secara terbuka tanpa berspekulasi soal penyebab teknis sebelum terverifikasi.',
    actions: [
      'Susun template holding statement 150 kata untuk 3 skenario isu paling berisiko.',
      'Buat matriks eskalasi kontak cepat antara tim PR, Legal, dan Operasional.',
    ],
  },
  'Digital PR': {
    points: [
      'Rancang materi rilis digital agar ramah pencarian (SEO-friendly) sekaligus mudah dikutip menjadi konten visual di media sosial.',
      'Bedakan peran KOL edukatif dan media digital arus utama dalam menyebarkan kredibilitas pesan kampanye.',
      'Pantau percakapan organik (social listening) selama 48 jam pertama pasca-peluncuran untuk menangkap pertanyaan berulang audiens.',
    ],
    strategy:
      'Integrasikan Digital Newsroom + Social-First Storytelling: kemas data riset/kampanye menjadi artikel utama bernilai kutip tinggi yang didukung aset visual mikro untuk distribusi multi-platform.',
    actions: [
      'Buat kalender distribusi konten 14 hari pasca-rilis beserta format aset per platform.',
      'Siapkan daftar pertanyaan audiens yang paling mungkin muncul beserta respons resminya.',
    ],
  },
  'Public Affairs': {
    points: [
      'Lakukan pemetaan pemangku kepentingan berdasarkan tingkat pengaruh dan posisi sikap terhadap kebijakan terkait.',
      'Sajikan policy brief berbasis data industri dan dampak ekonomi-sosial agar argumen diterima secara objektif oleh regulator.',
      'Jaga dialog rutin berbasis edukasi dan transparansi, bukan hanya mendekati pemangku kebijakan saat muncul draf regulasi baru.',
    ],
    strategy:
      'Bangun Evidence-Based Stakeholder Engagement dengan memadukan riset kebijakan ringkas (policy brief 2 halaman), koalisi asosiasi industri, serta forum diskusi multipihak yang konstruktif.',
    actions: [
      'Lengkapi peta pemangku kepentingan dengan posisi isu dan rencana pendekatan masing-masing pihak.',
      'Ringkas argumen posisi organisasi ke dalam format executive brief 1–2 halaman.',
    ],
  },
  'CSR & Sustainability': {
    points: [
      'Hindari narasi greenwashing dengan selalu menautkan program CSR ke metrik dampak yang terverifikasi dan relevan dengan bisnis inti.',
      'Libatkan penerima manfaat komunitas sebagai penutur cerita utama (human-centered storytelling), bukan sekadar foto seremonial.',
      'Selaraskan pelaporan program keberlanjutan dengan kerangka ESG sehingga bernilai bagi masyarakat maupun investor.',
    ],
    strategy:
      'Gunakan pendekatan Impact-First Sustainability Storytelling: dokumentasikan baseline kondisi awal, proses pemberdayaan bersama mitra lokal, dan perubahan terukur pasca-program.',
    actions: [
      'Audit materi publikasi CSR agar seluruh klaim dilengkapi angka capaian dan periode waktu yang jelas.',
      'Rancang alur wawancara singkat untuk menggali kisah dampak nyata dari penerima manfaat.',
    ],
  },
  'Event & Protocol': {
    points: [
      'Kunci tata urutan keprotokolan (penyambutan VIP, tata tempat duduk, susunan sambutan, dan penyebutan gelar) minimal H-3 sebelum acara.',
      'Siapkan rundown skenario cadangan (Plan B) untuk keterlambatan tamu kehormatan, kendala teknis AV, atau perubahan cuaca.',
      'Integrasikan alur media corner dan kesempatan doorstop ke dalam rundown agar kebutuhan peliputan tetap tertib.',
    ],
    strategy:
      'Terapkan Precision Protocol & Media Flow Management: satukan tim protokol, LO VIP, dan koordinator media dalam satu matriks komunikasi lapangan menit-per-menit.',
    actions: [
      'Finalisasi daftar gelar resmi tamu kehormatan dan tata urutan sambutan untuk MC.',
      'Tambahkan kolom skenario kontingensi pada rundown gladi resik acara.',
    ],
  },
  'Internal Communications': {
    points: [
      'Komunikasikan perubahan organisasi secara transparan melalui manajer lini terlebih dahulu sebelum pengumuman massal ke seluruh karyawan.',
      'Pilih kanal internal berdasarkan urgensi dan kedalaman pesan—email/town hall untuk arah strategis, kanal chat/intranet untuk pembaruan harian.',
      'Sediakan ruang umpan balik dua arah anonim agar kegelisahan karyawan tertangkap lebih awal.',
    ],
    strategy:
      'Bangun Cascade Communication System melalui peran pemimpin unit (people managers) sebagai penghubung pesan strategis perusahaan dengan konteks kerja tim masing-masing.',
    actions: [
      'Susun toolkit FAQ khusus manajer lini untuk menjawab pertanyaan tim tentang agenda perubahan.',
      'Rancang survei denyut singkat (3 pertanyaan) pasca-town hall untuk mengukur kejelasan pesan.',
    ],
  },
  'Startup/Tech PR': {
    points: [
      'Terjemahkan jargon produk teknologi menjadi cerita manfaat nyata bagi pengguna dan efisiensi ekosistem industri.',
      'Siapkan narasi founder yang otentik untuk membangun otoritas pemikiran (thought leadership), terutama di luar momen pendanaan.',
      'Kemas data penggunaan atau tren pengguna internal secara anonim sebagai bahan berita yang disukai media teknologi dan bisnis.',
    ],
    strategy:
      'Jalankan Product-to-Ecosystem Narrative: posisikan startup sebagai penggerak solusi masalah industri dengan dukungan data tren pengguna serta sudut pandang tajam dari founder.',
    actions: [
      'Ubah 3 fitur utama produk menjadi kalimat manfaat sederhana bebas jargon teknis.',
      'Susun bank 3 topik opini/komentar pakar bagi founder untuk merespons isu industri terkini.',
    ],
  },
};

export function createPractitionerSummary(
  mentor: MentorProfile,
  session: BookingSession
): SessionSummary {
  const template = TRACK_SUMMARIES[mentor.track];
  const baseDate = new Date();
  const formatTarget = (daysAhead: number) => {
    const d = new Date(baseDate.getTime() + daysAhead * 86400000);
    return d.toISOString().slice(0, 10);
  };

  return {
    authoredBy: `${mentor.name} (${mentor.role})`,
    authorRole: 'practitioner',
    guidancePoints: [
      `Terkait topik "${session.topic}": ${template.points[0]}`,
      template.points[1],
      template.points[2],
    ],
    strategyRecommendation: template.strategy,
    actionItems: [
      {
        id: `act-${Date.now()}-1`,
        text: template.actions[0],
        done: false,
        targetDate: formatTarget(4),
      },
      {
        id: `act-${Date.now()}-2`,
        text: template.actions[1],
        done: false,
        targetDate: formatTarget(10),
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}
