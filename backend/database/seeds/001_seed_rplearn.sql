-- ========================================================
-- RPLearn Seed Data
-- Sesuai dengan Hierarchical Task Analysis (HTA) RPLearn
-- ========================================================

-- 1. Demo Users (Password: password123)
INSERT INTO users (id, name, email, password_hash, role)
VALUES
    (1, 'Mahasiswa RPL', 'mahasiswa@rplearn.ac.id', '$2b$10$ThZdH8t60Zw/mdf3J0.Tf.EjF80dG46H2vpzwBasaA.t.4WboxrKe', 'student'),
    (2, 'Dosen Pengampu RPL', 'dosen@rplearn.ac.id', '$2b$10$ThZdH8t60Zw/mdf3J0.Tf.EjF80dG46H2vpzwBasaA.t.4WboxrKe', 'instructor')
ON CONFLICT (id) DO NOTHING;

-- 2. Slot 12 modul; judul dan deskripsi diisi melalui database.
INSERT INTO meetings (id, meeting_number, title, description)
VALUES
    (1, 1, 'Modul 1', NULL),
    (2, 2, 'Modul 2', NULL),
    (3, 3, 'Modul 3', NULL),
    (4, 4, 'Modul 4', NULL),
    (5, 5, 'Modul 5', NULL),
    (6, 6, 'Modul 6', NULL),
    (7, 7, 'Modul 7', NULL),
    (8, 8, 'Modul 8', NULL),
    (9, 9, 'Modul 9', NULL),
    (10, 10, 'Modul 10', NULL),
    (11, 11, 'Modul 11', NULL),
    (12, 12, 'Modul 12', NULL)
ON CONFLICT (id) DO NOTHING;

-- 3. Submateri dikelola langsung melalui database.
-- Seed tidak lagi menyisipkan isi materi dummy.

-- 4. Ujian: Exam Check (Modul 1 - 12) & Final Exam
INSERT INTO exams (id, type, meeting_id, title, description, duration_minutes, passing_score)
VALUES
    (1, 'exam_check', 1, 'Exam Check: Modul 1', 'Evaluasi pemahaman konsep pengantar perangkat lunak & model proses.', 15, 70.00),
    (2, 'exam_check', 2, 'Exam Check: Modul 2', 'Evaluasi pemahaman agility & recommended process model.', 15, 70.00),
    (3, 'exam_check', 3, 'Exam Check: Modul 3', 'Evaluasi pemahaman prinsip praktik & aspek manusia dalam tim RPL.', 15, 70.00),
    (4, 'exam_check', 4, 'Exam Check: Modul 4', 'Evaluasi pemahaman requirements engineering & pemodelan kebutuhan.', 15, 70.00),
    (5, 'exam_check', 5, 'Exam Check: Modul 5', 'Evaluasi pemahaman konsep perancangan & arsitektur perangkat lunak.', 15, 70.00),
    (6, 'exam_check', 6, 'Exam Check: Modul 6', 'Evaluasi pemahaman perancangan komponen, UX, DFD & UML.', 15, 70.00),
    (7, 'exam_check', 7, 'Exam Check: Modul 7', 'Evaluasi pemahaman design for mobility & pattern-based design.', 15, 70.00),
    (8, 'exam_check', 8, 'Exam Check: Modul 8', 'Evaluasi pemahaman konsep kualitas & software reviews.', 15, 70.00),
    (9, 'exam_check', 9, 'Exam Check: Modul 9', 'Evaluasi pemahaman SQA & software security engineering.', 15, 70.00),
    (10, 'exam_check', 10, 'Exam Check: Modul 10', 'Evaluasi pemahaman prinsip dan implementasi keamanan perangkat lunak.', 15, 70.00),
    (11, 'exam_check', 11, 'Exam Check: Modul 11', 'Evaluasi pemahaman pengujian tingkat komponen & automated tools.', 15, 70.00),
    (12, 'exam_check', 12, 'Exam Check: Modul 12', 'Evaluasi pemahaman strategi integration testing.', 15, 70.00),
    (13, 'final_exam', NULL, 'Final Exam: Rekayasa Perangkat Lunak', 'Ujian evaluasi akhir komprehensif mencakup keseluruhan 12 modul RPL.', 60, 75.00)
ON CONFLICT (id) DO NOTHING;

-- 5. Soal-soal Ujian & Pilihan Jawaban
-- Soal Exam Check Modul 1
INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (1, 1, 1, 'Apa yang membedakan Rekayasa Perangkat Lunak (Software Engineering) dari sekadar pemrograman (programming)?', 'Software Engineering mencakup seluruh siklus hidup pengembangan (SDLC), analisis, perancangan, jaminan kualitas, hingga pemeliharaan sistem, bukan hanya penulisan kode.'),
    (2, 1, 2, 'Model proses pengembangan perangkat lunak manakah yang bersifat sekuensial linier klasik?', 'Waterfall model adalah model sekuensial linier di mana setiap fase harus selesai sebelum fase berikutnya dimulai.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_options (question_id, option_key, option_text, is_correct)
VALUES
    (1, 'A', 'Software engineering hanya fokus pada penulisan sintaks kode yang cepat.', false),
    (1, 'B', 'Software engineering mencakup seluruh siklus hidup sistem, analisis, kualitas, hingga pemeliharaan.', true),
    (1, 'C', 'Software engineering tidak memerlukan pengujian perangkat lunak.', false),
    (1, 'D', 'Programming lebih luas cakupannya dibanding Software Engineering.', false),

    (2, 'A', 'Scrum', false),
    (2, 'B', 'Extreme Programming', false),
    (2, 'C', 'Waterfall Model', true),
    (2, 'D', 'Kanban', false);

-- Soal Final Exam
INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (3, 13, 1, 'Prinsip Agile manifesto menekankan pada nilai apa dalam pengembangan perangkat lunak?', 'Agile lebih menghargai kolaborasi dengan pelanggan dan respons terhadap perubahan daripada sekadar mengikuti rencana kaku.'),
    (4, 13, 2, 'Apa tujuan utama dari dilakukannya Software Quality Assurance (SQA)?', 'SQA bertujuan memastikan proses dan produk perangkat lunak memenuhi standar kualitas yang ditetapkan secara terencana dan sistematis.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_options (question_id, option_key, option_text, is_correct)
VALUES
    (3, 'A', 'Dokumentasi menyeluruh di atas perangkat lunak yang berfungsi.', false),
    (3, 'B', 'Proses dan alat kerja di atas interaksi individu.', false),
    (3, 'C', 'Kolaborasi dengan pelanggan dan respons terhadap perubahan di atas rencana kaku.', true),
    (3, 'D', 'Negosiasi kontrak di atas kolaborasi.', false),

    (4, 'A', 'Menghilangkan kebutuhan pengujian unit.', false),
    (4, 'B', 'Memastikan proses dan produk memenuhi standar kualitas yang ditetapkan secara sistematis.', true),
    (4, 'C', 'Mempercepat rilis produk tanpa memperhatikan bug.', false),
    (4, 'D', 'Menggantikan peran pengembang dalam menulis kode.', false);

-- Soal Exam Check Modul 2-12
INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (5, 2, 1, 'Nilai utama proses Agile yang membedakannya dari proses tradisional adalah ...', 'Agile menekankan iterasi pendek, kolaborasi, serta kemampuan beradaptasi terhadap perubahan.'),
    (6, 2, 2, 'Metode Agile yang paling sering menggunakan sprint adalah ...', 'Scrum membagi pekerjaan menjadi sprint dengan perencanaan dan evaluasi berkala.'),
    (7, 3, 1, 'Praktik terbaik dalam membangun tim pengembangan adalah ...', 'Komunikasi terbuka dan kolaborasi diperlukan agar praktik tim dapat berjalan efektif.'),
    (8, 3, 2, 'Aspek manusia yang berpengaruh terhadap keberhasilan proyek adalah ...', 'Motivasi, keterampilan, pengalaman, dan kerja sama anggota tim memengaruhi hasil proyek.'),
    (9, 4, 1, 'Tahap awal untuk memahami kebutuhan pengguna disebut ...', 'Requirements engineering dimulai dengan elicitation atau penggalian kebutuhan.'),
    (10, 4, 2, 'Dokumen yang memuat kebutuhan fungsional dan nonfungsional disebut ...', 'Software Requirements Specification mendokumentasikan kebutuhan perangkat lunak secara terstruktur.'),
    (11, 5, 1, 'Tujuan utama perancangan arsitektur perangkat lunak adalah ...', 'Arsitektur menentukan struktur, komponen, hubungan, dan kualitas utama sistem.'),
    (12, 5, 2, 'Gaya arsitektur dengan lapisan-pemisahan tanggung jawab disebut ...', 'Arsitektur berlapis mengelompokkan fungsi berdasarkan tanggung jawab masing-masing lapisan.'),
    (13, 6, 1, 'Tujuan pemodelan UML adalah ...', 'UML menyediakan notasi visual untuk memodelkan struktur dan perilaku sistem.'),
    (14, 6, 2, 'Diagram yang memvisualisasikan aliran data pada sistem adalah ...', 'DFD digunakan untuk menggambarkan proses, aliran data, penyimpanan, dan entitas eksternal.'),
    (15, 7, 1, 'Pertimbangan penting pada aplikasi mobile adalah ...', 'Perangkat mobile memiliki keterbatasan layar, baterai, konektivitas, dan sumber daya.'),
    (16, 7, 2, 'Pattern-based design bertujuan untuk ...', 'Desain berbasis pola menggunakan solusi yang telah terbukti untuk masalah berulang.'),
    (17, 8, 1, 'Software quality bergantung pada ...', 'Kualitas software dipengaruhi oleh kesesuaian kebutuhan, proses, dokumentasi, pengujian, dan pemeliharaan.'),
    (18, 8, 2, 'Software review dilakukan untuk ...', 'Review membantu menemukan cacat sejak dini sebelum masuk ke tahap berikutnya.'),
    (19, 9, 1, 'Software Quality Assurance berfokus pada ...', 'SQA mengatur proses agar aktivitas pengembangan menghasilkan produk berkualitas.'),
    (20, 9, 2, 'Tujuan software security engineering adalah ...', 'Security engineering membangun sistem yang tahan terhadap ancaman, serangan, dan penyalahgunaan.'),
    (21, 10, 1, 'Praktik dasar pengamanan aplikasi adalah ...', 'Validasi input dan penerapan prinsip least privilege mengurangi risiko serangan.'),
    (22, 10, 2, 'Autentikasi digunakan untuk ...', 'Autentikasi memastikan identitas pengguna atau sistem sebelum memberikan akses.'),
    (23, 11, 1, 'Pengujian komponen berfokus pada ...', 'Pengujian unit atau komponen memvalidasi perilaku bagian terkecil dari perangkat lunak.'),
    (24, 11, 2, 'Keuntungan automated testing adalah ...', 'Pengujian otomatis mempercepat eksekusi ulang, meningkatkan konsistensi, dan mendukung regresi.'),
    (25, 12, 1, 'Tujuan integration testing adalah ...', 'Integration testing memverifikasi interaksi dan pertukaran data antar komponen.'),
    (26, 12, 2, 'Strategi integration testing bottom-up memulai pengujian dari ...', 'Bottom-up integration menguji komponen tingkat rendah terlebih dahulu, lalu membangun ke atas.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_options (question_id, option_key, option_text, is_correct) VALUES
    (5, 'A', 'Kemampuan beradaptasi terhadap perubahan', true), (5, 'B', 'Dokumentasi sepenuhnya sebelum coding', false), (5, 'C', 'Tidak melibatkan pengguna', false), (5, 'D', 'Pengujian hanya setelah selesai', false),
    (6, 'A', 'Scrum', true), (6, 'B', 'Waterfall', false), (6, 'C', 'Prototype tunggal', false), (6, 'D', 'Big-bang', false),
    (7, 'A', 'Komunikasi terbuka dan kolaborasi', true), (7, 'B', 'Kerja individu tanpa koordinasi', false), (7, 'C', 'Menghindari pertemuan', false), (7, 'D', 'Menyembunyikan masalah', false),
    (8, 'A', 'Motivasi dan kerja sama tim', true), (8, 'B', 'Jenis monitor saja', false), (8, 'C', 'Warna logo aplikasi', false), (8, 'D', 'Jumlah halaman dokumen', false),
    (9, 'A', 'Penggalian kebutuhan', true), (9, 'B', 'Deployment', false), (9, 'C', 'Penutupan proyek', false), (9, 'D', 'Pemulihan data', false),
    (10, 'A', 'Software Requirements Specification', true), (10, 'B', 'Source code', false), (10, 'C', 'Binary executable', false), (10, 'D', 'Deployment script', false),
    (11, 'A', 'Menentukan struktur dan hubungan komponen sistem', true), (11, 'B', 'Menulis semua fungsi bahasa pemrograman', false), (11, 'C', 'Menghapus kebutuhan pengguna', false), (11, 'D', 'Mengganti pengujian', false),
    (12, 'A', 'Arsitektur berlapis', true), (12, 'B', 'Single-line editor', false), (12, 'C', 'Flat-file deployment', false), (12, 'D', 'Manual testing', false),
    (13, 'A', 'Memodelkan struktur dan perilaku sistem', true), (13, 'B', 'Mengompilasi aplikasi', false), (13, 'C', 'Menggantikan database', false), (13, 'D', 'Mengelola server produksi', false),
    (14, 'A', 'DFD', true), (14, 'B', 'Class diagram', false), (14, 'C', 'Use case diagram', false), (14, 'D', 'Gantt chart', false),
    (15, 'A', 'Keterbatasan layar, baterai, dan konektivitas', true), (15, 'B', 'Ukuran papan ketik standar', false), (15, 'C', 'Tidak ada jaringan internet', false), (15, 'D', 'Tidak perlu UX', false),
    (16, 'A', 'Menggunakan solusi desain yang telah terbukti', true), (16, 'B', 'Menulis ulang semua komponen', false), (16, 'C', 'Menghapus pola kebutuhan', false), (16, 'D', 'Menghindari dokumentasi', false),
    (17, 'A', 'Kesesuaian kebutuhan, proses, dan pengujian', true), (17, 'B', 'Jumlah baris kode saja', false), (17, 'C', 'Warna antarmuka saja', false), (17, 'D', 'Nama database saja', false),
    (18, 'A', 'Menemukan cacat sejak dini', true), (18, 'B', 'Menghindari implementasi', false), (18, 'C', 'Menghapus kebutuhan', false), (18, 'D', 'Menggantikan testing sepenuhnya', false),
    (19, 'A', 'Mengatur proses untuk menghasilkan produk berkualitas', true), (19, 'B', 'Menulis kode tanpa standar', false), (19, 'C', 'Menghapus audit', false), (19, 'D', 'Memproduksi binary saja', false),
    (20, 'A', 'Membangun sistem tahan terhadap ancaman', true), (20, 'B', 'Mempercepat desain tanpa keamanan', false), (20, 'C', 'Menghilangkan autentikasi', false), (20, 'D', 'Menyimpan password plaintext', false),
    (21, 'A', 'Validasi input dan least privilege', true), (21, 'B', 'Menonaktifkan seluruh firewall', false), (21, 'C', 'Mengabaikan validasi', false), (21, 'D', 'Menggunakan password umum', false),
    (22, 'A', 'Memastikan identitas pengguna', true), (22, 'B', 'Memproses laporan keuangan', false), (22, 'C', 'Memformat hard disk', false), (22, 'D', 'Menghapus log', false),
    (23, 'A', 'Memvalidasi perilaku komponen terkecil', true), (23, 'B', 'Memvalidasi seluruh bisnis tanpa unit', false), (23, 'C', 'Menghapus integrasi', false), (23, 'D', 'Mengganti deployment', false),
    (24, 'A', 'Eksekusi regresi yang konsisten dan cepat', true), (24, 'B', 'Menghapus kebutuhan pengujian', false), (24, 'C', 'Menghindari bug secara otomatis', false), (24, 'D', 'Menggantikan seluruh analisis kebutuhan', false),
    (25, 'A', 'Memverifikasi interaksi antar komponen', true), (25, 'B', 'Menghapus modul', false), (25, 'C', 'Mengujikan warna UI saja', false), (25, 'D', 'Menggantikan unit testing', false),
    (26, 'A', 'Komponen tingkat rendah', true), (26, 'B', 'Komponen tingkat antarmuka saja', false), (26, 'C', 'Server produksi', false), (26, 'D', 'Pengguna akhir', false);

-- Tambahan soal agar setiap Exam Check memiliki 5 soal
INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (27, 1, 3, 'Siklus hidup pengembangan perangkat lunak umumnya mencakup tahap ...', 'SDLC mencakup analisis, perancangan, implementasi, pengujian, dan pemeliharaan.'),
    (28, 1, 4, 'Aktivitas yang memastikan perangkat lunak memenuhi kebutuhan disebut ...', 'Verifikasi dan validasi memastikan hasil pembangunan sesuai spesifikasi dan kebutuhan pengguna.'),
    (29, 1, 5, 'Mengapa pemeliharaan diperlukan setelah perangkat lunak dirilis?', 'Perangkat lunak perlu diperbarui untuk mengatasi bug, perubahan kebutuhan, dan lingkungan baru.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (30, 2, 3, 'Praktik utama dalam Scrum untuk mengevaluasi hasil sprint adalah ...', 'Sprint review digunakan untuk memeriksa hasil increment bersama stakeholders.'),
    (31, 2, 4, 'Retrospective sprint bertujuan untuk ...', 'Retrospective membantu tim mengevaluasi proses dan merencanakan peningkatan.'),
    (32, 2, 5, 'Continuous integration dalam Agile bertujuan ...', 'Continuous integration menggabungkan perubahan kode secara berkala untuk mendeteksi masalah lebih awal.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (33, 3, 3, 'Faktor yang membantu efektivitas komunikasi tim adalah ...', 'Tujuan, peran, dan kanal komunikasi yang jelas mengurangi miskomunikasi.'),
    (34, 3, 4, 'Pair programming terutama membantu dalam ...', 'Dua pengembang bekerja bersama dapat meningkatkan kualitas dan transfer pengetahuan.'),
    (35, 3, 5, 'Konflik dalam tim sebaiknya ditangani dengan ...', 'Konflik diselesaikan melalui diskusi terbuka, fokus pada masalah, dan kesepakatan bersama.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (36, 4, 3, 'User story biasanya ditulis untuk menggambarkan ...', 'User story menjelaskan kebutuhan pengguna dari sudut pandang manfaat yang ingin dicapai.'),
    (37, 4, 4, 'Requirements traceability digunakan untuk ...', 'Traceability menghubungkan kebutuhan dengan desain, implementasi, pengujian, dan perubahan.'),
    (38, 4, 5, 'Kebutuhan nonfungsional berkaitan dengan ...', 'Nonfunctional requirement mencakup kinerja, keamanan, keandalan, dan usability.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (39, 5, 3, 'Separation of concerns bertujuan untuk ...', 'Pemisahan tanggung jawab membuat komponen lebih mudah dipahami, diuji, dan dipelihara.'),
    (40, 5, 4, 'Modularity dalam arsitektur berarti ...', 'Modularitas membagi sistem menjadi unit yang independen dengan antarmuka yang jelas.'),
    (41, 5, 5, 'Trade-off arsitektur harus mempertimbangkan ...', 'Keputusan arsitektur menyeimbangkan kinerja, biaya, skalabilitas, keamanan, dan pemeliharaan.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (42, 6, 3, 'Use case diagram digunakan untuk menggambarkan ...', 'Use case memodelkan interaksi aktor dengan fungsi yang disediakan sistem.'),
    (43, 6, 4, 'Wireframe berguna pada tahap desain untuk ...', 'Wireframe menampilkan struktur awal antarmuka sebelum detail visual dan implementasi.'),
    (44, 6, 5, 'Class diagram menggambarkan ...', 'Class diagram memodelkan kelas, atribut, operasi, dan hubungan antar kelas.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (45, 7, 3, 'Offline-first pada aplikasi mobile bertujuan untuk ...', 'Offline-first menjaga fungsi aplikasi tetap tersedia meskipun konektivitas terbatas.'),
    (46, 7, 4, 'Responsiveness pada perangkat mobile berarti ...', 'Antarmuka harus menyesuaikan ukuran layar dan memberikan respons cepat.'),
    (47, 7, 5, 'Battery efficiency dapat ditingkatkan dengan ...', 'Gunakan sinkronisasi, lokasi, dan proses latar belakang hanya sesuai kebutuhan.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (48, 8, 3, 'Code review membantu meningkatkan kualitas melalui ...', 'Review memungkinkan pendapat bersama untuk menemukan kesalahan dan meningkatkan keterbacaan kode.'),
    (49, 8, 4, 'Software defect adalah ...', 'Defect adalah cacat atau penyimpangan yang menyebabkan produk tidak memenuhi kebutuhan atau spesifikasi.'),
    (50, 8, 5, 'Preventive quality control bertujuan untuk ...', 'Pengendalian preventif mencegah cacat sejak proses pengembangan melalui standar dan praktik terbaik.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (51, 9, 3, 'Secure coding dilakukan untuk ...', 'Secure coding menerapkan pola pemrograman yang mengurangi kerentanan keamanan.'),
    (52, 9, 4, 'Threat modeling digunakan untuk ...', 'Threat modeling mengidentifikasi aset, ancaman, dan pengendalian sejak tahap perancangan.'),
    (53, 9, 5, 'Security testing bertujuan untuk ...', 'Security testing menemukan kelemahan yang dapat dieksploitasi oleh pelaku ancaman.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (54, 10, 3, 'Authorization menentukan ...', 'Authorization mengatur hak pengguna setelah identitasnya berhasil diautentikasi.'),
    (55, 10, 4, 'Enkripsi digunakan untuk ...', 'Enkripsi melindungi kerahasiaan data dengan mengubahnya menjadi bentuk yang tidak terbaca.'),
    (56, 10, 5, 'Audit log berguna untuk ...', 'Log audit mencatat aktivitas penting untuk investigasi dan pemantauan keamanan.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (57, 11, 3, 'Test case yang baik harus memiliki ...', 'Test case yang baik mencakup kondisi awal, langkah, data, dan hasil yang diharapkan.'),
    (58, 11, 4, 'Unit test umumnya dibuat oleh ...', 'Unit test dibuat oleh pengembang untuk memverifikasi fungsi atau komponen secara terpisah.'),
    (59, 11, 5, 'Regression testing memastikan bahwa ...', 'Regression testing memeriksa perubahan baru tidak merusak fitur yang sudah berfungsi.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (60, 12, 3, 'Strategi integration top-down menguji komponen dari ...', 'Top-down integration dimulai dari modul tingkat atas, lalu melengkapi lapisan bawah dengan stub.'),
    (61, 12, 4, 'Stub digunakan dalam top-down testing sebagai ...', 'Stub mensimulasikan komponen bawahan yang belum tersedia atau belum diuji.'),
    (62, 12, 5, 'Driver digunakan dalam bottom-up testing sebagai ...', 'Driver mensimulasikan pemanggil modul yang diperlukan saat pengujian berjalan dari bawah.')
ON CONFLICT (id) DO NOTHING;

-- Pilihan jawaban tambahan untuk 36 soal
INSERT INTO question_options (question_id, option_key, option_text, is_correct)
SELECT v.question_id, v.option_key, v.option_text, v.is_correct
FROM (VALUES
    (27,'A','Analisis, perancangan, implementasi, pengujian, dan pemeliharaan',true),(27,'B','Hanya penulisan kode',false),(27,'C','Hanya deployment',false),(27,'D','Hanya dokumentasi',false),
    (28,'A','Verifikasi dan validasi',true),(28,'B','Maintenance saja',false),(28,'C','Coding saja',false),(28,'D','Rekrutmen',false),
    (29,'A','Mengatasi bug dan perubahan kebutuhan',true),(29,'B','Menghapus seluruh aplikasi',false),(29,'C','Mengganti pengguna',false),(29,'D','Menghilangkan database',false),
    (30,'A','Sprint review',true),(30,'B','Daily stand-up saja',false),(30,'C','Deployment manual',false),(30,'D','Code archive',false),
    (31,'A','Mengevaluasi dan meningkatkan proses tim',true),(31,'B','Menambahkan bug',false),(31,'C','Menghapus sprint',false),(31,'D','Menilai gaji',false),
    (32,'A','Mendeteksi masalah integrasi lebih awal',true),(32,'B','Mengganti pengujian',false),(32,'C','Menghindari commit',false),(32,'D','Menunda rilis',false),
    (33,'A','Tujuan dan kanal komunikasi yang jelas',true),(33,'B','Informasi yang tertutup',false),(33,'C','Tidak ada pertemuan',false),(33,'D','Peran yang bertumpang tindih',false),
    (34,'A','Meningkatkan kualitas dan transfer pengetahuan',true),(34,'B','Mengurangi kolaborasi',false),(34,'C','Menghapus testing',false),(34,'D','Mempercepat penutupan proyek',false),
    (35,'A','Diskusi terbuka dan kesepakatan bersama',true),(35,'B','Mengabaikan masalah',false),(35,'C','Menghapus anggota tim',false),(35,'D','Menutup komunikasi',false),
    (36,'A','Kebutuhan pengguna dan manfaat yang diharapkan',true),(36,'B','Nama server',false),(36,'C','Urutan commit',false),(36,'D','Versi compiler',false),
    (37,'A','Menghubungkan kebutuhan dengan implementasi dan pengujian',true),(37,'B','Menghapus kebutuhan lama',false),(37,'C','Mengatur alamat email',false),(37,'D','Mempercepat database',false),
    (38,'A','Kualitas seperti performa, keamanan, dan keandalan',true),(38,'B','Tombol tertentu saja',false),(38,'C','Kode warna saja',false),(38,'D','Nama folder saja',false),
    (39,'A','Membatasi tanggung jawab setiap bagian',true),(39,'B','Menggabungkan semua fungsi',false),(39,'C','Menghapus modul',false),(39,'D','Menghilangkan antarmuka',false),
    (40,'A','Pembagian sistem menjadi unit dengan antarmuka jelas',true),(40,'B','Penulisan satu file besar',false),(40,'C','Penghapusan komponen',false),(40,'D','Penamaan variabel acak',false),
    (41,'A','Kinerja, biaya, skalabilitas, keamanan, dan pemeliharaan',true),(41,'B','Hanya warna antarmuka',false),(41,'C','Hanya jumlah halaman',false),(41,'D','Hanya nama tim',false),
    (42,'A','Interaksi aktor dengan fungsi sistem',true),(42,'B','Struktur tabel database',false),(42,'C','Urutan proses CPU',false),(42,'D','Isi source code',false),
    (43,'A','Menampilkan struktur awal antarmuka',true),(43,'B','Mengganti seluruh kode',false),(43,'C','Menjalankan server',false),(43,'D','Menghapus desain',false),
    (44,'A','Kelas, atribut, operasi, dan relasi',true),(44,'B','Aliran data antar proses',false),(44,'C','Interaksi pengguna',false),(44,'D','Waktu proyek',false),
    (45,'A','Aplikasi tetap berfungsi saat koneksi terbatas',true),(45,'B','Aplikasi selalu membutuhkan internet',false),(45,'C','Aplikasi tidak menyimpan data',false),(45,'D','Aplikasi tidak dapat offline',false),
    (46,'A','Menyesuaikan tampilan pada berbagai ukuran layar',true),(46,'B','Menambah berat aplikasi',false),(46,'C','Menghapus antarmuka',false),(46,'D','Membatasi semua layar',false),
    (47,'A','Membatasi sinkronisasi dan proses latar belakang',true),(47,'B','Menjalankan semua sensor terus-menerus',false),(47,'C','Menghapus cache',false),(47,'D','Memakai GPS tanpa batas',false),
    (48,'A','Menemukan kesalahan dan meningkatkan keterbacaan',true),(48,'B','Menghapus pengujian',false),(48,'C','Mengurangi kualitas',false),(48,'D','Menghilangkan dokumentasi',false),
    (49,'A','Cacat atau penyimpangan dari kebutuhan',true),(49,'B','Versi rilis',false),(49,'C','Dokumen kebutuhan',false),(49,'D','Nama pengguna',false),
    (50,'A','Mencegah cacat sejak proses dimulai',true),(50,'B','Menghilangkan pengujian',false),(50,'C','Menerima semua bug',false),(50,'D','Menunda rilis',false),
    (51,'A','Mengurangi kerentanan melalui pola pemrograman aman',true),(51,'B','Menggunakan password plaintext',false),(51,'C','Mengabaikan validasi',false),(51,'D','Menonaktifkan keamanan',false),
    (52,'A','Mengidentifikasi aset, ancaman, dan pengendalian',true),(52,'B','Membuat laporan keuangan',false),(52,'C','Menghapus server',false),(52,'D','Mengurangi kebutuhan',false),
    (53,'A','Menemukan kelemahan yang dapat dieksploitasi',true),(53,'B','Mengubah database',false),(53,'C','Menghapus autentikasi',false),(53,'D','Memformat server',false),
    (54,'A','Hak atau izin pengguna terhadap sumber daya',true),(54,'B','Identitas pengguna',false),(54,'C','Lokasi server',false),(54,'D','Nama aplikasi',false),
    (55,'A','Melindungi kerahasiaan data',true),(55,'B','Mempercepat jaringan',false),(55,'C','Menghapus backup',false),(55,'D','Mematikan server',false),
    (56,'A','Investigasi dan pemantauan aktivitas keamanan',true),(56,'B','Menghapus data',false),(56,'C','Mengatur warna UI',false),(56,'D','Membuat akun baru',false),
    (57,'A','Prasyarat, langkah, data, dan hasil yang diharapkan',true),(57,'B','Hanya judul',false),(57,'C','Hanya nama penguji',false),(57,'D','Hanya tanggal',false),
    (58,'A','Pengembang',true),(58,'B','Pemasar',false),(58,'C','Akuntan',false),(58,'D','Desainer logo',false),
    (59,'A','Perubahan baru tidak merusak fitur lama',true),(59,'B','Semua bug hilang',false),(59,'C','Tidak perlu pengujian',false),(59,'D','Database otomatis aman',false),
    (60,'A','Komponen tingkat atas ke bawah',true),(60,'B','Pengguna akhir saja',false),(60,'C','Server produksi saja',false),(60,'D','Dokumentasi saja',false),
    (61,'A','Mensimulasikan komponen bawahan',true),(61,'B','Mensimulasikan pengguna',false),(61,'C','Menghapus modul atas',false),(61,'D','Membuat database',false),
    (62,'A','Mensimulasikan pemanggil modul',true),(62,'B','Menghapus modul bawah',false),(62,'C','Mengganti semua test case',false),(62,'D','Menjalankan server produksi',false)
) AS v(question_id, option_key, option_text, is_correct)
WHERE NOT EXISTS (
    SELECT 1 FROM question_options qo
    WHERE qo.question_id = v.question_id
);

-- Final Exam: tambah 13 soal agar totalnya menjadi 15
INSERT INTO exam_questions (id, exam_id, question_order, question_text, explanation)
VALUES
    (63, 13, 3, 'Dalam model Waterfall, fase berikutnya dimulai ketika ...', 'Setiap fase Waterfall diselesaikan dan hasilnya disetujui sebelum pekerjaan berlanjut ke fase berikutnya.'),
    (64, 13, 4, 'Apa tujuan utama Sprint Review dalam Scrum?', 'Sprint Review digunakan untuk meninjau increment yang selesai bersama stakeholder dan menentukan tindak lanjut.'),
    (65, 13, 5, 'Contoh kebutuhan nonfungsional adalah ...', 'Kebutuhan waktu respons menggambarkan aspek kinerja, bukan fungsi spesifik sistem.'),
    (66, 13, 6, 'Use case diagram terutama menggambarkan ...', 'Use case diagram memperlihatkan aktor dan interaksinya dengan fungsi yang disediakan sistem.'),
    (67, 13, 7, 'Keuntungan utama arsitektur berlapis adalah ...', 'Pemisahan ke dalam lapisan membantu menjaga tanggung jawab komponen tetap terstruktur.'),
    (68, 13, 8, 'Mengapa perangkat lunak sebaiknya dirancang secara modular?', 'Modularitas membantu komponen dikembangkan, diuji, dan dipelihara secara lebih terpisah.'),
    (69, 13, 9, 'Prinsip desain responsif pada aplikasi mobile adalah ...', 'Desain responsif menyesuaikan tata letak dengan ukuran layar dan konteks perangkat.'),
    (70, 13, 10, 'Manfaat utama code review sebelum perubahan digabungkan adalah ...', 'Code review membantu menemukan defect dan meningkatkan keterbacaan sebelum perubahan digabungkan.'),
    (71, 13, 11, 'Audit proses dalam Software Quality Assurance bertujuan untuk ...', 'Audit memeriksa apakah proses pengembangan dijalankan sesuai standar dan prosedur kualitas.'),
    (72, 13, 12, 'Prinsip least privilege berarti ...', 'Pengguna dan proses hanya diberi hak akses minimum yang dibutuhkan untuk tugasnya.'),
    (73, 13, 13, 'Cara yang tepat untuk menyimpan kata sandi pengguna adalah ...', 'Kata sandi sebaiknya disimpan sebagai hash kuat dengan salt, bukan sebagai teks biasa.'),
    (74, 13, 14, 'Unit testing memeriksa ...', 'Unit test memverifikasi perilaku unit terkecil secara terisolasi dari komponen lain.'),
    (75, 13, 15, 'Integration testing berfokus pada ...', 'Integration testing memastikan komponen bekerja bersama dan bertukar data dengan benar.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_options (question_id, option_key, option_text, is_correct)
SELECT v.question_id, v.option_key, v.option_text, v.is_correct
FROM (VALUES
    (63,'A','Semua fitur sudah dirilis ke pengguna',false),(63,'B','Fase sebelumnya selesai dan hasilnya disetujui',true),(63,'C','Tidak ada dokumentasi yang dibuat',false),(63,'D','Pengujian seluruh sistem dilewati',false),
    (64,'A','Menetapkan gaji anggota tim',false),(64,'B','Menghapus product backlog',false),(64,'C','Mengganti daily scrum',false),(64,'D','Meninjau increment bersama stakeholder',true),
    (65,'A','Pengguna dapat membuat akun',false),(65,'B','Sistem dapat mencetak laporan',false),(65,'C','Halaman harus merespons dalam batas waktu tertentu',true),(65,'D','Pengguna dapat mengubah profil',false),
    (66,'A','Aktor dan fungsi yang disediakan sistem',true),(66,'B','Urutan instruksi di dalam metode',false),(66,'C','Topologi jaringan fisik',false),(66,'D','Pemakaian memori setiap proses',false),
    (67,'A','Menggabungkan seluruh tanggung jawab dalam satu modul',false),(67,'B','Memisahkan tanggung jawab sistem ke lapisan yang terstruktur',true),(67,'C','Menghilangkan antarmuka antar komponen',false),(67,'D','Menghapus kebutuhan pemeliharaan',false),
    (68,'A','Agar semua kode berada dalam satu file',false),(68,'B','Agar pengujian tidak diperlukan',false),(68,'C','Agar komponen lebih mudah diuji dan dipelihara',true),(68,'D','Agar seluruh modul saling bergantung',false),
    (69,'A','Tata letak menyesuaikan ukuran layar perangkat',true),(69,'B','Ukuran teks selalu dipatok untuk satu layar',false),(69,'C','Navigasi dihilangkan pada layar kecil',false),(69,'D','Konten hanya dapat digunakan saat online',false),
    (70,'A','Menunda deteksi masalah sampai aplikasi dirilis',false),(70,'B','Menggantikan seluruh pengujian otomatis',false),(70,'C','Menghapus kebutuhan dokumentasi',false),(70,'D','Menemukan defect dan memperbaiki keterbacaan kode',true),
    (71,'A','Memastikan proyek memiliki lebih banyak rapat',false),(71,'B','Memeriksa kepatuhan proses terhadap standar kualitas',true),(71,'C','Menggantikan seluruh aktivitas pengujian',false),(71,'D','Menentukan desain antarmuka pengguna',false),
    (72,'A','Semua pengguna diberi hak administrator',false),(72,'B','Akses tidak pernah ditinjau',false),(72,'C','Hak akses dibatasi pada kebutuhan tugas',true),(72,'D','Akun bersama digunakan untuk semua orang',false),
    (73,'A','Menyimpan hash kuat beserta salt',true),(73,'B','Menyimpan kata sandi sebagai teks biasa',false),(73,'C','Menampilkan kata sandi pada log',false),(73,'D','Menggunakan satu kata sandi untuk seluruh akun',false),
    (74,'A','Interaksi semua layanan di lingkungan produksi',false),(74,'B','Tampilan aplikasi pada berbagai perangkat',false),(74,'C','Kinerja jaringan antar server',false),(74,'D','Perilaku satu unit perangkat lunak secara terisolasi',true),
    (75,'A','Ejaan dan tata bahasa dokumentasi',false),(75,'B','Interaksi dan pertukaran data antar komponen',true),(75,'C','Warna dan kontras antarmuka saja',false),(75,'D','Kebutuhan pengguna tanpa menjalankan sistem',false)
) AS v(question_id, option_key, option_text, is_correct)
WHERE NOT EXISTS (
    SELECT 1 FROM question_options qo
    WHERE qo.question_id = v.question_id AND qo.option_key = v.option_key
);

-- 6. Demo Percakapan AI Chatbot
INSERT INTO chat_conversations (id, user_id, title)
VALUES
    (1, 1, 'Konsultasi Model Proses Agile vs Waterfall')
ON CONFLICT (id) DO NOTHING;

INSERT INTO chat_messages (conversation_id, sender, message)
VALUES
    (1, 'user', 'Halo, bisa jelaskan kapan sebaiknya kita menggunakan Waterfall dibanding Agile?'),
    (1, 'bot', 'Halo! Waterfall sangat cocok jika kebutuhan sistem sudah sangat jelas, stabil, dan jarang berubah sejak awal. Sedangkan Agile sangat direkomendasikan untuk proyek dinamis dengan kebutuhan yang terus berkembang bersama feedback pengguna.')
ON CONFLICT DO NOTHING;

-- Sinkronisasi urutan sequence PostgreSQL
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('meetings_id_seq', (SELECT MAX(id) FROM meetings));
SELECT setval('submaterials_id_seq', (SELECT MAX(id) FROM submaterials));
SELECT setval('exams_id_seq', (SELECT MAX(id) FROM exams));
SELECT setval('exam_questions_id_seq', (SELECT MAX(id) FROM exam_questions));
SELECT setval('chat_conversations_id_seq', (SELECT MAX(id) FROM chat_conversations));
