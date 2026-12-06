export type WartaCategory = 'Liturgi' | 'Diakonia' | 'Pembangunan' | 'Kategorial'

export interface WartaItem {
  id: string
  category: WartaCategory
  dateLabel: string
  title: string
  summary: string
  detail: string
  location: string
  issuer?: string
}

export interface WorshipSchedule {
  id: string
  eyebrow: string
  title: string
  schedule: string
  description: string
  featured?: boolean
  iconType: 'cross' | 'users' | 'music'
}

export interface AgendaItem {
  id: string
  dayShort: string
  dateNum: string
  title: string
  time: string
  location: string
  leader: string
  notes: string
}

export interface DevotionalData {
  liturgySeason: string
  dateLabel: string
  verseText: string
  verseRef: string
  summary: string
  fullReflection: string[]
  prayerTopic: string
}

export interface FamilyRecord {
  id: string
  kkCode: string
  familyName: string
  memberCount: number
  region: string
  whatsapp: string
  monthlyDues: number
}

export type DuesPeriodKey = 'Desember 2026' | 'November 2026' | 'Oktober 2026'

export const DUES_PERIODS: DuesPeriodKey[] = [
  'Desember 2026',
  'November 2026',
  'Oktober 2026',
]

export const INITIAL_FAMILIES: FamilyRecord[] = [
  {
    id: 'fam-1',
    kkCode: 'KK-001',
    familyName: 'Kel. Bpk. Marthen Tandi & Ibu Yohana',
    memberCount: 4,
    region: 'Wilayah I',
    whatsapp: '0812-4410-2211',
    monthlyDues: 60000,
  },
  {
    id: 'fam-2',
    kkCode: 'KK-002',
    familyName: 'Kel. Bpk. Petrus Sarungallo & Ibu Martha Bua',
    memberCount: 3,
    region: 'Wilayah I',
    whatsapp: '0813-5520-1940',
    monthlyDues: 60000,
  },
  {
    id: 'fam-3',
    kkCode: 'KK-003',
    familyName: 'Kel. Bpk. Lukas Rumpun & Ibu Ester',
    memberCount: 3,
    region: 'Wilayah I',
    whatsapp: '0852-9901-3344',
    monthlyDues: 65000,
  },
  {
    id: 'fam-4',
    kkCode: 'KK-004',
    familyName: 'Kel. Bpk. Yunus Palinggi & Ibu Naomi',
    memberCount: 3,
    region: 'Wilayah II',
    whatsapp: '0821-8834-1120',
    monthlyDues: 65000,
  },
  {
    id: 'fam-5',
    kkCode: 'KK-005',
    familyName: 'Kel. Ibu Maria Sonda',
    memberCount: 2,
    region: 'Wilayah II',
    whatsapp: '0813-7721-8890',
    monthlyDues: 50000,
  },
  {
    id: 'fam-6',
    kkCode: 'KK-006',
    familyName: 'Kel. Bpk. Amos Demma & Ibu Ruth',
    memberCount: 3,
    region: 'Wilayah II',
    whatsapp: '0853-4119-7702',
    monthlyDues: 50000,
  },
]

export const INITIAL_PAID_BY_PERIOD: Record<DuesPeriodKey, Record<string, string>> = {
  'Desember 2026': {
    'fam-1': '2 Des 2026',
    'fam-3': '4 Des 2026',
    'fam-5': '5 Des 2026',
  },
  'November 2026': {
    'fam-1': '3 Nov 2026',
    'fam-2': '8 Nov 2026',
    'fam-3': '5 Nov 2026',
    'fam-4': '12 Nov 2026',
    'fam-5': '6 Nov 2026',
  },
  'Oktober 2026': {
    'fam-1': '2 Okt 2026',
    'fam-2': '7 Okt 2026',
    'fam-3': '4 Okt 2026',
    'fam-4': '9 Okt 2026',
    'fam-5': '3 Okt 2026',
    'fam-6': '11 Okt 2026',
  },
}

export const INITIAL_STATS = {
  kkCount: 6,
  memberCount: 18,
  sundayTime: '08.30 WITA',
  churchLocation: 'Gedung Gereja Silo Penanian',
  cashBalance: 14750000,
  paidDues: 175000,
  commissionCount: 6,
  commissionLabel: 'SMGT, PPGT, PWGT, PKBGT & Lainnya',
}

export const WORSHIP_SCHEDULES: WorshipSchedule[] = [
  {
    id: 'sched-1',
    eyebrow: 'IBADAH RAYA',
    title: 'Kebaktian Minggu Pagi',
    schedule: 'Setiap Hari Minggu • 08.30 WITA',
    description:
      'Dilayani oleh Pendeta Jemaat & Majelis Jemaat. Termasuk ibadah Sekolah Minggu (SMGT) pada jam yang sama.',
    featured: true,
    iconType: 'cross',
  },
  {
    id: 'sched-2',
    eyebrow: 'RUKUN KELUARGA',
    title: 'Ibadah Rumah Tangga',
    schedule: 'Rabu & Kamis • 17.00 WITA',
    description:
      'Bergilir antar keluarga dalam setiap sektor/wilayah pelayanan di Jemaat Silo Penanian.',
    iconType: 'users',
  },
  {
    id: 'sched-3',
    eyebrow: 'DOA & KATEGORIAL',
    title: 'Persekutuan & Paduan Suara',
    schedule: 'Jumat & Sabtu • 16.30 WITA',
    description:
      'Meliputi persekutuan PWGT, PKBGT, PPGT, doa syafaat jemaat, dan latihan pujian liturgis.',
    iconType: 'music',
  },
]

export const INITIAL_WARTA: WartaItem[] = [
  {
    id: 'warta-1',
    category: 'Liturgi',
    dateLabel: 'Minggu, 6 Des 2026 • 08.30 WITA',
    title: 'Ibadah Minggu Adven II & Penyalaan Lilin Adven',
    summary:
      'Kebaktian Minggu pagi dipimpin oleh Pendeta Jemaat di Gedung Gereja Silo Penanian. Jemaat diimbau hadir 15 menit lebih awal untuk persiapan liturgis.',
    detail:
      'Ibadah Adven II mengajak seluruh keluarga besar GTM Jemaat Silo Penanian memasuki minggu pengharapan dengan khidmat. Akan dilaksanakan penyalaan Lilin Adven II oleh perwakilan Majelis dan Komisi SMGT, dilanjutkan ramah tamah hangat di selasar gereja.',
    location: 'Gedung Gereja Silo Penanian',
    issuer: 'GTM Jemaat Silo Penanian',
  },
  {
    id: 'warta-2',
    category: 'Diakonia',
    dateLabel: 'Selasa, 8 Des 2026 • 15.30 WITA',
    title: 'Pelayanan Diakonia & Kunjungan Kasih Jemaat',
    summary:
      'Tim Diakonia bersama Majelis Jemaat akan melaksanakan kunjungan kasih dan penyerahan paket diakonia bagi warga sakit serta keluarga lansia di Wilayah I & II.',
    detail:
      'Rombongan diakonia berkumpul di Konsistori pukul 15.15 WITA sebelum mengunjungi 4 keluarga di Wilayah I dan Wilayah II. Jemaat yang ingin menitipkan tanda kasih atau buah tangan dapat menghubungi koordinator Diakonia.',
    location: 'Wilayah I & II Jemaat Silo Penanian',
    issuer: 'GTM Jemaat Silo Penanian',
  },
  {
    id: 'warta-3',
    category: 'Pembangunan',
    dateLabel: 'Sabtu, 12 Des 2026 • 07.30 WITA',
    title: 'Kerja Bakti Penataan Halaman & Fasilitas Pastori',
    summary:
      'Seluruh kepala keluarga dan pemuda PPGT diajak bergotong royong merapikan lingkungan gereja dan pastori menjelang perayaan Natal Jemaat.',
    detail:
      'Kegiatan meliputi pembersihan halaman utama, penataan taman, pengecatan pagar kayu, serta pemeriksaan kelayakan ruang pastori. Diharapkan masing-masing keluarga membawa perlengkapan kerja bakti seperlunya.',
    location: 'Halaman Gereja & Pastori Silo Penanian',
    issuer: 'GTM Jemaat Silo Penanian',
  },
  {
    id: 'warta-4',
    category: 'Kategorial',
    dateLabel: 'Jumat, 11 Des 2026 • 16.30 WITA',
    title: 'Latihan Gabungan Paduan Suara & Persekutuan PWGT',
    summary:
      'Latihan pujian liturgis untuk ibadah menyambut Natal serta persekutuan kaum perempuan PWGT di Balai Jemaat.',
    detail:
      'Latihan dipimpin oleh seksi musik gereja dengan fokus lagu-lagu pujian tradisional Toraja Mamasa dan kidung Adven. Disediakan ramah tamah hangat bersama keluarga.',
    location: 'Ruang Konsistori & Balai Jemaat',
    issuer: 'GTM Jemaat Silo Penanian',
  },
]

export const INITIAL_AGENDA: AgendaItem[] = [
  {
    id: 'agenda-1',
    dayShort: 'MIN',
    dateNum: '06',
    title: 'Ibadah Minggu Adven II',
    time: '08.30 WITA',
    location: 'Gedung Gereja Silo Penanian',
    leader: 'Pdt. Jemaat & Majelis Bertugas',
    notes: 'Harap hadir 15 menit sebelum ibadah dimulai untuk saat teduh bersama.',
  },
  {
    id: 'agenda-2',
    dayShort: 'RAB',
    dateNum: '09',
    title: 'Ibadah Rukun Keluarga Wilayah I',
    time: '17.00 WITA',
    location: 'Rumah Kel. Bpk. Marthen Tandi',
    leader: 'Pnt. Wilayah I',
    notes: 'Membawa Alkitab dan Kidung Jemaat. Terbuka bagi seluruh keluarga wilayah I.',
  },
  {
    id: 'agenda-3',
    dayShort: 'JUM',
    dateNum: '11',
    title: 'Persekutuan PWGT & Latihan Paduan Suara',
    time: '16.30 WITA',
    location: 'Ruang Konsistori & Balai Jemaat',
    leader: 'Pengurus PWGT & Tim Musik',
    notes: 'Persiapan lagu pujian untuk rangkaian ibadah Adven dan Natal Jemaat.',
  },
]

export const DAILY_DEVOTIONAL: DevotionalData = {
  liturgySeason: 'Masa Adven II • Kalender Liturgi GTM',
  dateLabel: 'Sabtu, 5 Des 2026',
  verseText:
    '“Persiapkanlah jalan bagi TUHAN, luruskanlah di padang belantara jalan raya bagi Allah kita.”',
  verseRef: 'YESAYA 40 : 3 (TB)',
  summary:
    'Di tengah kesibukan menjelang akhir tahun, panggilan Adven mengajak Jemaat Silo Penanian menata hati, merajut damai dalam keluarga, dan mempersiapkan ruang bagi karya penyelamatan Allah.',
  fullReflection: [
    'Seruan Nabi Yesaya mengingatkan umat Tuhan bahwa persiapan menyambut kedatangan-Nya tidak dimulai dari kemegahan lahiriah, melainkan dari hati yang direndahkan dan relasi keluarga yang dipulihkan.',
    'Sebagai satu persekutuan di GTM Jemaat Silo Penanian, masa Adven adalah kesempatan indah untuk saling menguatkan antar generasi—dari anak-anak SMGT, pemuda PPGT, kaum ibu PWGT, hingga kaum bapak PKBGT.',
    'Mari kita hadirkan damai Kristus mulai dari meja makan keluarga, tutur kata yang lembut, serta kepedulian nyata bagi sesama jemaat yang membutuhkan penguatan doa.',
  ],
  prayerTopic: 'Kel. Rumpun & Pembangunan Pastori',
}

export const COMMISSION_OPTIONS = [
  'SMGT (Sekolah Minggu Gereja Toraja)',
  'PPGT (Persekutuan Pemuda Gereja Toraja)',
  'PWGT (Persekutuan Wanita Gereja Toraja)',
  'PKBGT (Persekutuan Kaum Bapak)',
  'Tim Musik & Paduan Suara',
  'Pelayanan Diakonia & Kunjungan',
]
