-- Data contoh (boleh dihapus/diubah sebelum di-apply bila ingin mulai dari kosong)

INSERT INTO families (id,kk_code,family_name,member_count,region,whatsapp,monthly_dues) VALUES ('fam-1','KK-001','Kel. Bpk. Marthen Tandi & Ibu Yohana',4,'Wilayah I','0812-4410-2211',60000);
INSERT INTO families (id,kk_code,family_name,member_count,region,whatsapp,monthly_dues) VALUES ('fam-2','KK-002','Kel. Bpk. Petrus Sarungallo & Ibu Martha Bua',3,'Wilayah I','0813-5520-1940',60000);
INSERT INTO families (id,kk_code,family_name,member_count,region,whatsapp,monthly_dues) VALUES ('fam-3','KK-003','Kel. Bpk. Lukas Rumpun & Ibu Ester',3,'Wilayah I','0852-9901-3344',65000);
INSERT INTO families (id,kk_code,family_name,member_count,region,whatsapp,monthly_dues) VALUES ('fam-4','KK-004','Kel. Bpk. Yunus Palinggi & Ibu Naomi',3,'Wilayah II','0821-8834-1120',65000);
INSERT INTO families (id,kk_code,family_name,member_count,region,whatsapp,monthly_dues) VALUES ('fam-5','KK-005','Kel. Ibu Maria Sonda',2,'Wilayah II','0813-7721-8890',50000);
INSERT INTO families (id,kk_code,family_name,member_count,region,whatsapp,monthly_dues) VALUES ('fam-6','KK-006','Kel. Bpk. Amos Demma & Ibu Ruth',3,'Wilayah II','0853-4119-7702',50000);

INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Desember 2026','fam-1','2 Des 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Desember 2026','fam-3','4 Des 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Desember 2026','fam-5','5 Des 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('November 2026','fam-1','3 Nov 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('November 2026','fam-2','8 Nov 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('November 2026','fam-3','5 Nov 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('November 2026','fam-4','12 Nov 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('November 2026','fam-5','6 Nov 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Oktober 2026','fam-1','2 Okt 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Oktober 2026','fam-2','7 Okt 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Oktober 2026','fam-3','4 Okt 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Oktober 2026','fam-4','9 Okt 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Oktober 2026','fam-5','3 Okt 2026');
INSERT INTO dues_payments (period,family_id,paid_date) VALUES ('Oktober 2026','fam-6','11 Okt 2026');

INSERT INTO warta (id,category,date_label,title,summary,detail,location,issuer,created_at) VALUES ('warta-1','Liturgi','Minggu, 6 Des 2026 • 08.30 WITA','Ibadah Minggu Adven II & Penyalaan Lilin Adven','Kebaktian Minggu pagi dipimpin oleh Pendeta Jemaat di Gedung Gereja Silo Penanian. Jemaat diimbau hadir 15 menit lebih awal untuk persiapan liturgis.','Ibadah Adven II mengajak seluruh keluarga besar GTM Jemaat Silo Penanian memasuki minggu pengharapan dengan khidmat. Akan dilaksanakan penyalaan Lilin Adven II oleh perwakilan Majelis dan Komisi SMGT, dilanjutkan ramah tamah hangat di selasar gereja.','Gedung Gereja Silo Penanian','GTM Jemaat Silo Penanian',1000);
INSERT INTO warta (id,category,date_label,title,summary,detail,location,issuer,created_at) VALUES ('warta-2','Diakonia','Selasa, 8 Des 2026 • 15.30 WITA','Pelayanan Diakonia & Kunjungan Kasih Jemaat','Tim Diakonia bersama Majelis Jemaat akan melaksanakan kunjungan kasih dan penyerahan paket diakonia bagi warga sakit serta keluarga lansia di Wilayah I & II.','Rombongan diakonia berkumpul di Konsistori pukul 15.15 WITA sebelum mengunjungi 4 keluarga di Wilayah I dan Wilayah II. Jemaat yang ingin menitipkan tanda kasih atau buah tangan dapat menghubungi koordinator Diakonia.','Wilayah I & II Jemaat Silo Penanian','GTM Jemaat Silo Penanian',999);
INSERT INTO warta (id,category,date_label,title,summary,detail,location,issuer,created_at) VALUES ('warta-3','Pembangunan','Sabtu, 12 Des 2026 • 07.30 WITA','Kerja Bakti Penataan Halaman & Fasilitas Pastori','Seluruh kepala keluarga dan pemuda PPGT diajak bergotong royong merapikan lingkungan gereja dan pastori menjelang perayaan Natal Jemaat.','Kegiatan meliputi pembersihan halaman utama, penataan taman, pengecatan pagar kayu, serta pemeriksaan kelayakan ruang pastori. Diharapkan masing-masing keluarga membawa perlengkapan kerja bakti seperlunya.','Halaman Gereja & Pastori Silo Penanian','GTM Jemaat Silo Penanian',998);
INSERT INTO warta (id,category,date_label,title,summary,detail,location,issuer,created_at) VALUES ('warta-4','Kategorial','Jumat, 11 Des 2026 • 16.30 WITA','Latihan Gabungan Paduan Suara & Persekutuan PWGT','Latihan pujian liturgis untuk ibadah menyambut Natal serta persekutuan kaum perempuan PWGT di Balai Jemaat.','Latihan dipimpin oleh seksi musik gereja dengan fokus lagu-lagu pujian tradisional Toraja Mamasa dan kidung Adven. Disediakan ramah tamah hangat bersama keluarga.','Ruang Konsistori & Balai Jemaat','GTM Jemaat Silo Penanian',997);

INSERT INTO agenda (id,sort_order,day_short,date_num,title,time,location,leader,notes) VALUES ('agenda-1',0,'MIN','06','Ibadah Minggu Adven II','08.30 WITA','Gedung Gereja Silo Penanian','Pdt. Jemaat & Majelis Bertugas','Harap hadir 15 menit sebelum ibadah dimulai untuk saat teduh bersama.');
INSERT INTO agenda (id,sort_order,day_short,date_num,title,time,location,leader,notes) VALUES ('agenda-2',1,'RAB','09','Ibadah Rukun Keluarga Wilayah I','17.00 WITA','Rumah Kel. Bpk. Marthen Tandi','Pnt. Wilayah I','Membawa Alkitab dan Kidung Jemaat. Terbuka bagi seluruh keluarga wilayah I.');
INSERT INTO agenda (id,sort_order,day_short,date_num,title,time,location,leader,notes) VALUES ('agenda-3',2,'JUM','11','Persekutuan PWGT & Latihan Paduan Suara','16.30 WITA','Ruang Konsistori & Balai Jemaat','Pengurus PWGT & Tim Musik','Persiapan lagu pujian untuk rangkaian ibadah Adven dan Natal Jemaat.');

-- Saldo kas di luar iuran Desember 2026 (14750000 - 175000)
INSERT INTO settings (key,value) VALUES ('cash_base','14575000');
