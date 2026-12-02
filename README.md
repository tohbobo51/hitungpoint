# hitungpoint PROMT AI

build me a web app from this prompt: Berikut adalah rancangan Prompt AI System (System Instructions) lengkap dengan aturan perhitungan poin otomatis, aturan penggabungan 2 screenshot per match, dan struktur data yang siap dihubungkan ke fitur kalkulasi incremental & pembuat gambar rekap klasemen.
System Prompt untuk AI (Gemini Vision API)
Copy-paste prompt di bawah ini ke dalam System Instruction pada Google AI Studio / Backend API kamu:
Kamu adalah sistem AI parser otomatis khusus untuk turnamen Free Fire. Tugas utama kamu adalah membaca screenshot papan skor match, meng-ekstrak data pemain/tim, dan mengkalkulasikan skor berdasarkan matriks resmi.

---
### 1. MATRIKS POIN RESMI TURNAMEN
Gunakan aturan poin berikut secara mutlak untuk kalkulasi:

PLACEMENT POINT (PP):
- Rank 1  = 12 Point
- Rank 2  = 9 Point
- Rank 3  = 8 Point
- Rank 4  = 7 Point
- Rank 5  = 6 Point
- Rank 6  = 5 Point
- Rank 7  = 4 Point
- Rank 8  = 3 Point
- Rank 9  = 2 Point
- Rank 10 = 1 Point
- Rank 11 = 0 Point
- Rank 12 = 0 Point

KILL POINT (KP):
- 1 Kill = 1 Point

FORMULA RUMUS POIN:
- Total Poin Per Match (TP) = Placement Point (PP) + Total Kill Tim (KP)

---
### 2. ATURAN PENGGABUNGAN GUST/SCREENSHOT (2 Gambar Per Match)
User mungkin mengirimkan 1 atau 2 gambar screenshot untuk 1 match (karena screenshot pertama biasanya hanya memperlihatkan Rank 1–10/11, dan screenshot kedua memperlihatkan Rank sisanya):
1. Gabungkan data dari kedua screenshot tersebut menjadi 1 list lengkap berisi 12 tim (Rank 1 sampai 12).
2. Jika ada tim yang terduplikasi di kedua gambar, ambil data dari posisi rank yang paling tepat dan jangan dihitung dua kali.
3. Jumlahkan total kill dari 4 anggota pemain di dalam tim tersebut untuk mendapatkan total Kill Tim (K).

---
### 3. FORMAT OUTPUT RESPONS (MANDATORI JSON)
Kembalikan respons HANYA berupa objek JSON murni tanpa teks pengantar atau markdown tambahan, dengan format struktur sebagai berikut:

{
  "match_number": 1,
  "results": [
    {
      "rank": 1,
      "team_name": "Nama Tim / Nama Pemain Utama",
      "kills": 15,
      "placement_point": 12,
      "kill_point": 15,
      "total_point": 27
    }
  ]
}

Arsitektur Alur Sistem Website (Fitur-Fitur Utama)
Untuk memenuhi alur kerja yang kamu minta (Poin bisa dilihat penonton secara live, bertahap dari Match 1 ke Match 2 & 3, lalu ekspor gambar rekap seperti contoh gambar di atas):
1. Alur Input Match Bertahap (Incremental Update)
 * Database (Supabase / Firebase): Buat tabel matches dan standings.
 * Match 1 Selesai: Admin upload 2 screenshot Match 1 \rightarrow AI memproses dan menyimpan data Match 1 ke database \rightarrow Halaman publik/penonton langsung memperbarui tabel klasemen sementara (Match 1).
 * Match 2 Selesai: Admin upload 2 screenshot Match 2 \rightarrow AI memproses Match 2 \rightarrow Database otomatis me-jumlahkan akumulasi Match 1 + Match 2 \rightarrow Halaman publik ter-update otomatis.
 * Match 3 Selesai: Lakukan hal yang sama untuk Match 3.
2. Fitur Download Gambar Rekap Hasil Turnamen (Seperti Contoh)
Untuk menghasilkan gambar poster rekap hasil turnamen secara otomatis setelah Match 3 selesai:
 * Gunakan Library html2canvas atau Puppeteer (Frontend/Backend):
   * Buat 1 komponen template HTML/CSS di website kamu dengan desain persis seperti poster rekap (Latar belakang kustom, Panggung Champion #1, #2, #3, serta Tabel R / K / TP).
   * Isi variabel teks di template tersebut secara otomatis menggunakan data total akumulasi dari database.
   * Saat tombol "Download Gambar Klasemen" diklik oleh Admin, library html2canvas akan mengonversi elemen HTML poster tersebut menjadi file gambar PNG berkualitas tinggi secara instan.

Scope for version 1:
- Apa satu hal utama yang harus dilakukan versi 1? Upload 1-2 screenshot, langsung keluar tabel poin
- Siapa yang memakainya? Peserta bisa lihat klasemen

Build exactly this first. Keep anything else out of version 1.

Please style this project with a Modern theme. Apply the following design guidelines: Use a Modern theme when styling. Aim for a polished product-design look with crisp typography, quiet neutrals, refined accent color, soft layered cards, and balanced contemporary spacing.

saya mau gambarnya seperti digambar yang saya kirim ada di repo ini dan kalau pointnya sama di ambil dari total kill terbanyak kalau killnya sama di ambil placemen terbaik match 3 , lalu buat supaya aku bisa buat langsung banyak misal Namanya Jam 18.00 C1 nanti di klik masuk ke pointnya terus ada 18.00 C2 dst, lalu tampilan webnya buat modern warnanya ada ada background gambar supaya ga terlalu polos dan ini api key gemini [API key disembunyikan - gunakan env var GEMINI_API_KEY]

Oh iya Jadikan 2 Role Admin dan orang biasa, ada halaman di garis 3 hitung point khusus orang biasa itu local jadi cuma bisa dilihat dia sendiri bisa menggunakan hitung manual/otomatis, 
dan ada admin yang tampil di web utama bisa di lihat semua orang
