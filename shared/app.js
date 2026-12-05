'use strict';
/* enviro.go: satu kode untuk tiga aplikasi (Petani, Driver, Hub). Aplikasi aktif ditentukan oleh window.ENVIRO_APP. */
(function(){
const APP=['petani','driver','hub'].includes(window.ENVIRO_APP)?window.ENVIRO_APP:'petani';
const ICONS=window.ICONS||{};
const J=window.JATIM||[];const KABM={};J.forEach(k=>KABM[k.id]=k);

/* ================== DATA REFERENSI (proposal) ================== */
const BIO={
 jerami:{n:'Jerami padi',t:['kompos','silase']},
 sekam:{n:'Sekam padi',t:['biochar','briket']},
 tongkol:{n:'Tongkol jagung',t:['biochar','briket']},
 bagasse:{n:'Bagasse tebu',t:['biobriket']},
 kopi:{n:'Kulit kopi',t:['poc','cdots']},
 kakao:{n:'Kulit kakao',t:['poc','cdots']},
 campuran:{n:'Campuran residu',t:['poc']}
};
const TECH={
 kompos:{n:'Kompos cepat (fast composting)',p:'kompos',y:[400,600],sen:{t:[45,65],h:[40,60]},sop:['Bahan dicacah dan dicampur agar rasio C/N seimbang','Jadwal pembalikan/aerasi tumpukan sudah ditetapkan','Kelembapan dan suhu tumpukan akan dipantau','Batch diberi label tanggal dan kode']},
 silase:{n:'Fermentasi silase',p:'silase',y:[500,700],sen:{t:[20,40],h:[60,75]},sop:['Jerami sudah dicacah','Bahan dipadatkan dalam wadah kedap udara (tanpa oksigen)','Wadah ditutup rapat dan diberi label batch']},
 biochar:{n:'Pirolisis kiln',p:'biochar',y:[250,350],sen:{t:[350,700],h:null},sop:['Operator memakai APD (sarung tangan, masker, kacamata)','Bahan kering dan tercacah','Kiln dicek aman, oksigen dibatasi saat pemanasan','Area bebas bahan mudah terbakar, alat pemadam siap']},
 briket:{n:'Densifikasi briket',p:'briket',y:[850,950],sen:{t:null,h:[8,15]},sop:['Bahan sudah dikeringkan','Bahan dihaluskan/dicacah','Perekat dan alat cetak siap','APD dipakai saat mesin beroperasi']},
 biobriket:{n:'Densifikasi briket bagasse',p:'briket',y:[200,250],sen:{t:null,h:[8,15]},sop:['Bagasse sudah dikeringkan','Bagasse dicacah halus','Perekat dan alat cetak siap','APD dipakai saat mesin beroperasi']},
 poc:{n:'Fermentasi anaerob (POC)',p:'poc',y:[200,300],sen:{t:[25,40],h:null},sop:['Bahan dicacah dan masuk wadah fermentasi','Wadah tertutup rapat (anaerob)','Label tanggal dan kode batch dipasang']},
 cdots:{n:'Unit inovasi C-Dots (hidrotermal)',p:'cdots',y:[10,50],sen:{t:[150,220],h:null},sop:['Dijalankan bersama mitra riset','Prosedur keselamatan laboratorium dipenuhi','Sampel diberi kode batch untuk uji mutu']}
};
const PROD={kompos:{n:'Kompos',u:'kg'},silase:{n:'Silase (pakan)',u:'kg'},biochar:{n:'Biochar',u:'kg'},briket:{n:'Biobriket',u:'kg'},poc:{n:'Pupuk Organik Cair',u:'liter'},cdots:{n:'C-Dots',u:'gram'}};
const KATALOG={
 kompos:{n:'Kompos 25 kg',ic:'p_kompos',poin:50,p:'kompos',q:25},
 poc:{n:'POC 1 liter',ic:'p_poc',poin:15,p:'poc',q:1},
 biochar:{n:'Biochar 10 kg',ic:'p_biochar',poin:60,p:'biochar',q:10},
 silase:{n:'Silase 25 kg',ic:'p_silase',poin:40,p:'silase',q:25},
 voucher:{n:'Potongan biaya layanan Rp10.000',ic:'p_voucher',poin:30,p:null,q:0}
};
const KENDARAAN={motor:{n:'Motor bak',c:300},pickup:{n:'Pick-up',c:1000},truk:{n:'Truk koperasi',c:3000}};
const ROLES={petani:{n:'Petani',ic:'r_petani'},driver:{n:'Driver',ic:'r_driver'},hub:{n:'Operator Hub',ic:'r_hub'},pemantau:{n:'Pemantau (Koperasi/Pemda)',ic:'r_pemantau'}};
const APPS={
 petani:{n:'Petani',ic:'r_petani',roles:['petani'],desc:'Setor limbah panen, pantau penjemputan, kumpulkan dan tukar poin.',steps:['<b>Setor</b> jerami, sekam, tongkol, bagasse, kulit kopi/kakao. Jangan dibakar.','<b>Dijemput</b> driver desa sesuai jadwal.','<b>Ditimbang</b> di hub, poin masuk otomatis.','<b>Tukar poin</b> dengan kompos, POC, biochar, silase.']},
 driver:{n:'Driver',ic:'r_driver',roles:['driver'],desc:'Susun rute penjemputan per klaster dan catat setiap titik jemput.',steps:['<b>Susun jadwal</b> otomatis sesuai kapasitas kendaraan.','<b>Navigasi</b> ke setiap titik lewat peta.','<b>Konfirmasi jemput</b> dengan berat dan lokasi GPS.','<b>Antar ke hub</b> dan pantau pendapatan jasa.']},
 hub:{n:'Hub',ic:'r_hub',roles:['hub','pemantau'],desc:'Timbang, olah sesuai SOP, catat mutu, distribusi, KPI, ledger, dan karbon.',steps:['<b>Timbang & klasifikasi</b> setoran, poin otomatis.','<b>Olah</b> per batch dengan checklist SOP dan catatan sensor.','<b>Distribusi</b> jalur komunitas dan pasar.','<b>Pantau</b> KPI, ledger, dan kredit karbon biochar.']}
};
const STAT={menunggu:'Diajukan',dijadwalkan:'Dijadwalkan',dijemput:'Dijemput',diterima:'Diterima hub',ditolak:'Ditolak',dibatalkan:'Dibatalkan'};
const KARUNG=20,MULT={A:1.2,B:1,C:.6};
const DEMO_PIN='1234',DEMO_PHONE={petani:'081200000001',driver:'081200000010',hub:'081200000020'};
const WAPI='https://www.emsifa.com/api-wilayah-indonesia/api/';

/* ================== PANDUAN TOMBOL ================== */
const HELP={
 helpToggle:['Tombol Panduan (?)','Menyalakan/mematikan Mode Panduan. Saat aktif, tombol bergaris kuning; ketuk untuk membaca fungsinya tanpa menjalankannya.'],
 syncDot:['Indikator sinyal & data','Hijau: online dan semua data terkirim. Kuning: ada data di HP menunggu dikirim. Abu-abu: tanpa sinyal (aplikasi tetap bisa dipakai). Ketuk untuk Sinkronisasi.'],
 bell:['Notifikasi','Kabar terbaru: jadwal jemput, poin masuk, produk siap diambil, dan bagian kredit karbon.'],
 w_masuk:['Masuk','Untuk yang sudah punya akun: masuk dengan nomor HP dan PIN.'],
 w_daftar:['Daftar','Untuk pengguna baru: membuat akun dengan nama, nomor HP, PIN, dan alamat di Jawa Timur.'],
 w_demo:['Akun demo','Masuk dengan akun contoh dan data simulasi agar semua alur bisa langsung dicoba. PIN demo 1234.'],
 l_phone:['Nomor HP','Nomor HP yang dipakai saat mendaftar, contoh 0812xxxxxxxx.'],
 l_pin:['PIN','4–6 angka rahasia milik Anda. Jangan berikan ke orang lain.'],
 l_go:['Masuk','Memeriksa nomor HP dan PIN lalu membuka Beranda. Setelah 5 kali salah, tunggu 30 detik.'],
 l_forgot:['Lupa PIN','Minta Operator Hub atau kader desa mengatur ulang PIN Anda dari menu Anggota.'],
 r_name:['Nama','Nama panggilan Anda; tampil di daftar penjemputan driver.'],
 r_role:['Jenis akun','Operator Hub mengelola timbang, olah, distribusi. Pemantau (koperasi/pemda) melihat KPI, ledger, dan karbon.'],
 r_wil:['Wilayah Jawa Timur','Pilih kabupaten/kota, lalu kecamatan dan desa. Daftar dimuat dari data wilayah resmi saat ada sinyal lalu disimpan di HP; tanpa sinyal bisa diketik manual.'],
 r_go:['Daftar & masuk','Menyimpan akun (tahap 1: registrasi & pemetaan anggota) lalu langsung masuk.'],
 h_setor:['Setor Biomassa','Membuka formulir setoran: pilih jenis limbah, perkiraan jumlah, lalu ajukan penjemputan.'],
 h_repeat:['Ulangi setoran terakhir','Template cepat: mengisi formulir dengan jenis dan jumlah setoran terakhir.'],
 h_status:['Status penjemputan','Semua setoran dan posisinya: diajukan, dijadwalkan, dijemput, diterima hub.'],
 h_poin:['Tukar poin','Katalog penukaran poin.'],
 h_ussd:['Layanan SMS/USSD','Simulasi kanal tanpa internet untuk HP biasa.'],
 h_belajar:['Belajar','Materi singkat bertingkat: pemilahan, SOP setoran, penggunaan aplikasi, operator hub, kewirausahaan driver.'],
 h_last:['Setoran terakhir','Ringkasan setoran terbaru. Ketuk untuk detail dan jejaknya.'],
 h_install:['Pasang aplikasi','Memasang aplikasi ke layar utama HP agar terbuka seperti aplikasi biasa dan tetap jalan tanpa sinyal.'],
 s_type:['Jenis biomassa','Ketuk simbol jenis limbah panen. Jenis menentukan jalur olahan di hub.'],
 s_chip:['Jumlah cepat','Mengisi perkiraan jumlah sekali ketuk.'],
 s_minus:['Kurangi','Mengurangi 10 kg (atau 1 karung).'],
 s_plus:['Tambah','Menambah 10 kg (atau 1 karung).'],
 s_unit:['Satuan','Kg atau karung. 1 karung dihitung ±20 kg (ditimbang ulang di hub).'],
 s_kg:['Isi jumlah manual','Ketik perkiraan jumlah. Berat pasti ditimbang di hub.'],
 s_loc:['Ubah lokasi jemput','Secara bawaan memakai alamat akun. Ubah jika biomassa ada di desa lain.'],
 s_gps:['Titik GPS','Merekam koordinat tumpukan biomassa agar driver bisa navigasi tepat. Opsional.'],
 s_date:['Tanggal siap jemput','Kapan biomassa siap diambil.'],
 s_note:['Catatan','Petunjuk lokasi untuk driver (opsional).'],
 s_voice:['Input suara','Ucapkan misalnya "jerami lima ratus". Jika tidak didukung, gunakan simbol.'],
 s_submit:['Ajukan penjemputan','Menyimpan setoran di HP (tetap bisa tanpa sinyal) dan mengirimkannya saat ada sinyal.'],
 d_cancel:['Batalkan setoran','Membatalkan permintaan yang belum dijadwalkan.'],
 d_back:['Kembali','Kembali ke halaman sebelumnya.'],
 r_item:['Kartu setoran','Detail, riwayat status, lokasi, batch olahan, dan kode ledger.'],
 p_redeem:['Tukar','Menukar poin dengan produk/potongan. Produk diambil di hub (jalur komunitas).'],
 dh_rute:['Buka rute','Halaman penyusunan jadwal dan daftar titik jemput.'],
 ru_vehicle:['Kendaraan','Kapasitas angkut menentukan pembagian rit.'],
 ru_date:['Tanggal jemput','Tanggal jadwal yang disusun.'],
 ru_plan:['Susun jadwal otomatis','Mengelompokkan permintaan per kabupaten (hub and spoke), mengurutkan klaster terdekat dari hub, lalu membagi per rit sesuai kapasitas.'],
 ru_map:['Rute di peta','Membuka Google Maps dengan semua titik rit berurutan, dari hub kembali ke hub.'],
 ru_nav:['Navigasi','Membuka peta ke titik ini (koordinat GPS petani jika ada, atau nama desa).'],
 ru_pickup:['Sudah dijemput','Mencatat berat dimuat dan lokasi GPS driver. Status petani menjadi "Dijemput".'],
 ru_skip:['Tidak di lokasi','Mengembalikan permintaan ke antrean.'],
 hh_stage:['Tahap alur','Tujuh tahap alur enviro.go dan jumlah data di tiap tahap.'],
 hh_anggota:['Anggota','Registrasi, pemetaan anggota, dan atur ulang PIN.'],
 hh_dasbor:['Dasbor KPI','Indikator kinerja dibanding target tahun pertama.'],
 hh_ledger:['Ledger','Jejak transaksi berantai yang tahan manipulasi.'],
 hh_karbon:['Karbon & MRV','Estimasi karbon tersimpan pada biochar dan penerbitan token karbon.'],
 hh_lacak:['Lacak kode','Menelusuri setoran, batch, distribusi, atau token dari hulu ke hilir.'],
 t_weigh:['Timbang & klasifikasi','Formulir penimbangan untuk setoran ini.'],
 t_kg:['Berat aktual','Hasil timbangan (kg). Selisih >15% dari berat dimuat driver ditandai.'],
 t_type:['Jenis terverifikasi','Koreksi jenis biomassa jika berbeda.'],
 t_moist:['Kadar air','Perkiraan kadar air (%). Makin kering, mutu makin baik.'],
 t_clean:['Kebersihan','Tingkat campuran kotoran/plastik/tanah.'],
 t_grade:['Mutu','Otomatis dari kadar air dan kebersihan; boleh diubah. A = poin ×1,2, B = ×1, C = ×0,6.'],
 t_accept:['Terima & beri poin','Mencatat diterima, menambah poin petani, mengirim notifikasi, menulis ledger.'],
 t_reject:['Tolak','Menolak setoran (misal tercampur sampah). Tanpa poin.'],
 pr_new:['Buat batch','Memulai batch dari bahan yang sudah ditimbang. Bahan diambil urut setoran terlama (FIFO) sehingga asal petani tercatat.'],
 pr_tech:['Teknologi','Jalur olahan. Hanya bahan yang sesuai bisa dipilih.'],
 pr_btype:['Bahan','Jenis biomassa batch ini.'],
 pr_bkg:['Jumlah bahan','Berat bahan (kg), maksimal sesuai stok.'],
 pr_sop:['Checklist SOP','Semua butir wajib dicentang sebelum batch dimulai.'],
 pr_start:['Mulai batch','Menyimpan batch berjalan dan mengurangi stok bahan.'],
 pr_sensor:['Catat sensor','Mencatat suhu dan kelembapan batch. Di luar rentang acuan diberi peringatan. Siap disambung ke sensor IoT.'],
 pr_finish:['Catat hasil & mutu','Mengisi hasil produksi dan hasil uji mutu (QC).'],
 pr_oqty:['Hasil aktual','Jumlah produk dihasilkan. Isian awal = nilai tengah perkiraan.'],
 pr_qc:['Hasil QC','Komersial: layak jual. Komunitas: hanya untuk anggota. Gagal: tidak masuk stok.'],
 pr_save:['Simpan hasil','Menutup batch, menambah stok, menulis ledger. Biochar lulus QC diberi tanda siap MRV karbon.'],
 di_kom:['Jalur komunitas','Menyalurkan produk ke anggota sebagai substitusi input atau demo plot.'],
 di_pasar:['Jalur pasar','Menjual produk ke mitra (UMKM, kafe, kelompok hortikultura, pasar tani).'],
 di_save:['Simpan distribusi','Mengurangi stok dan mencatat di ledger.'],
 di_handover:['Serahkan','Menandai produk hasil tukar poin sudah diambil anggota.'],
 k_input:['Isi ton biomassa','Perkiraan ton biomassa kering per jenis; tabel hasil terhitung otomatis.'],
 l_verify:['Periksa keaslian rantai','Menghitung ulang semua hash. Jika ada catatan diubah diam-diam, rantai dinyatakan rusak pada blok tersebut.'],
 kb_issue:['Verifikasi & terbitkan token','Menerbitkan token karbon untuk batch biochar ini dan membaginya ke petani pemasok sesuai porsi bahan.'],
 sy_now:['Sinkronkan sekarang','Mengirim data yang tersimpan di HP ke server koperasi (pada prototipe server disimulasikan).'],
 sy_offline:['Simulasi tanpa sinyal','Memaksa aplikasi bekerja seolah tanpa sinyal.'],
 sy_export:['Buat paket data (P2P)','Paket berisi data yang belum terkirim untuk dititipkan ke HP lain (Delay-Tolerant Networking).'],
 sy_copy:['Salin paket','Menyalin kode paket ke papan klip.'],
 sy_import:['Terima paket','Menggabungkan data dari HP lain tanpa menggandakan data yang sudah ada.'],
 sy_backup:['Cadangkan data','Mengunduh seluruh data sebagai berkas cadangan.'],
 sy_restore:['Pulihkan cadangan','Memuat berkas cadangan. Data di HP diganti isi cadangan.'],
 u_key:['Tombol angka','Mengetik angka/simbol.'],u_send:['Kirim','Mengirim input USSD.'],u_reset:['Batal','Menutup sesi USSD.'],
 u_sms:['Isi SMS','Format SETOR JENIS KG, contoh: SETOR JERAMI 500.'],u_smsSend:['Kirim SMS (simulasi)','Memproses SMS menjadi permintaan penjemputan.'],
 a_add:['Tambah anggota','Kader mendaftarkan anggota, termasuk petani tanpa HP (lewat SMS/USSD kader).'],
 a_pin:['Atur ulang PIN','Membuat PIN baru untuk anggota yang lupa PIN.'],
 ak_profile:['Ubah profil','Ubah nama, alamat, dan kelompok tani (opsional).'],
 ak_pin:['Ganti PIN','Mengganti PIN Anda.'],
 ak_set:['Pengaturan','Poin per 100 kg, tarif driver, lokasi hub, dan faktor karbon.'],
 ak_panduan:['Panduan lengkap','Alur dan fungsi semua tombol.'],
 ak_tour:['Ulangi tur','Menampilkan lagi tur pengenalan di setiap layar.'],
 ak_help:['Mode panduan','Sama dengan tombol ? di atas.'],
 ak_sync:['Sinkronisasi','Status sinyal, kirim data, paket P2P, cadangan.'],
 ak_apps:['Aplikasi lain','Buka/pasang enviro.go Petani, Driver, atau Hub.'],
 ak_demo:['Muat data contoh','Menambahkan akun dan data simulasi untuk mencoba semua alur.'],
 ak_clear:['Reset data ke 0','Mengosongkan setoran, poin, batch, stok, distribusi, token, dan ledger. Semua akun tetap.'],
 ak_reset:['Hapus semua data','Menghapus seluruh data di HP ini termasuk akun. Tidak bisa dibatalkan.'],
 ak_logout:['Keluar','Keluar dari akun di aplikasi ini. Data tetap tersimpan.'],
 'nav:/home':['Beranda','Halaman utama sesuai peran: ringkasan dan tombol pintas.'],'nav:/setor':['Setor','Membuat permintaan penjemputan biomassa.'],'nav:/riwayat':['Status / Riwayat','Petani: setoran dan statusnya. Driver: biomassa yang sudah dijemput dan pendapatan jasa.'],'nav:/poin':['Poin','Saldo poin, kredit karbon, dan katalog penukaran.'],'nav:/akun':['Akun','Profil, PIN, pengaturan, panduan, sinkronisasi, data, keluar.'],'nav:/rute':['Rute','Jadwal otomatis, peta rute, navigasi, dan konfirmasi jemput.'],'nav:/timbang':['Timbang','Menimbang dan mengklasifikasi biomassa, memberi poin.'],'nav:/proses':['Proses','Batch pengolahan sesuai SOP, sensor, hasil, dan mutu.'],'nav:/distribusi':['Distribusi','Jalur komunitas dan jalur pasar, serah tukar poin.'],'nav:/karbon':['Karbon','MRV biochar dan token karbon.'],'nav:/ledger':['Ledger','Buku transaksi berantai yang bisa diperiksa keasliannya.'],'nav:/lacak':['Lacak','Telusuri kode dari setoran hingga token karbon.'],
 sh_close:['Tutup','Menutup tanpa menyimpan.'],sh_yes:['Ya, lanjutkan','Menjalankan tindakan.'],sh_no:['Batal','Membatalkan tindakan.']
};
const HELP_GROUPS={
 umum:['Umum',['helpToggle','syncDot','bell','w_masuk','w_daftar','w_demo','l_phone','l_pin','l_go','l_forgot','r_name','r_wil','r_go','h_install']],
 petani:['Petani',['h_setor','h_repeat','h_status','h_poin','h_ussd','h_belajar','s_type','s_chip','s_minus','s_plus','s_unit','s_kg','s_loc','s_gps','s_date','s_note','s_voice','s_submit','r_item','d_cancel','p_redeem','u_key','u_send','u_reset','u_sms','u_smsSend']],
 driver:['Driver',['dh_rute','ru_vehicle','ru_date','ru_plan','ru_map','ru_nav','ru_pickup','ru_skip']],
 hub:['Hub & Pemantau',['r_role','hh_stage','hh_anggota','hh_dasbor','hh_ledger','hh_karbon','hh_lacak','t_weigh','t_kg','t_type','t_moist','t_clean','t_grade','t_accept','t_reject','pr_new','pr_tech','pr_btype','pr_bkg','pr_sop','pr_start','pr_sensor','pr_finish','pr_oqty','pr_qc','pr_save','di_kom','di_pasar','di_save','di_handover','a_add','a_pin','k_input','l_verify','kb_issue']],
 data:['Data & Akun',['sy_now','sy_offline','sy_export','sy_copy','sy_import','sy_backup','sy_restore','ak_profile','ak_pin','ak_set','ak_panduan','ak_tour','ak_help','ak_sync','ak_apps','ak_demo','ak_clear','ak_reset','ak_logout']]
};
const MODULES=[
 {id:'m1',lv:1,for:['petani','driver','hub','pemantau'],t:'Pemilahan biomassa & SOP setoran',pts:['Pisahkan per jenis: jerami, sekam, tongkol, bagasse, kulit kopi/kakao.','Jauhkan dari plastik, batu, dan tanah; setoran bersih dapat mutu A (poin ×1,2).','Keringkan bila bisa: kadar air ≤20% menaikkan mutu.','Jangan dibakar: residu yang dibakar hilang nilai ekonominya dan mencemari udara.']},
 {id:'m2',lv:2,for:['petani','driver','hub','pemantau'],t:'Memakai aplikasi & kanal layanan',pts:['Setor cukup 3 langkah: pilih simbol jenis, pilih jumlah, ajukan.','Tanpa sinyal tetap bisa: data disimpan di HP dan dikirim otomatis saat ada sinyal.','HP biasa: SMS "SETOR JERAMI 500" atau USSD *155#.','Tekan ? di pojok kanan atas untuk melihat fungsi setiap tombol.']},
 {id:'m3',lv:3,for:['hub','pemantau'],t:'Operator hub: kompos, fermentasi, pirolisis, QC',pts:['Kompos: jaga suhu 45–65 °C dan kelembapan 40–60%, balik tumpukan sesuai jadwal.','Silase & POC: wadah kedap udara, label tanggal dan kode batch.','Pirolisis: APD wajib, oksigen dibatasi, alat pemadam siap; catat suhu kiln untuk MRV.','QC tiap batch: catat hasil, mutu, dan alasan gagal agar SOP terus diperbaiki.']},
 {id:'m4',lv:4,for:['driver','hub','pemantau'],t:'Kewirausahaan driver & pemasaran',pts:['Gabungkan titik per klaster agar muatan penuh dan biaya per kg turun.','Konfirmasi jemput dengan berat dan GPS: dasar pendapatan jasa yang transparan.','Tawarkan briket ke kafe/restoran, biochar ke kelompok hortikultura, kompos & POC ke pasar tani.','Catat setiap penjualan di Distribusi agar omzet koperasi terukur.']},
 {id:'m5',lv:1,for:['petani','hub','pemantau'],t:'Demo plot: buktikan dulu, baru percaya',pts:['Hub menyiapkan petak percontohan kompos dan biochar di lahan anggota.','Bandingkan hasil dan biaya pupuk satu musim tanam dengan petak biasa.','Uji silase pada ternak anggota dan catat konsumsi pakan.','Hasil demo dibagikan di pertemuan kelompok tani dan papan informasi desa.']}
];

/* ================== UTIL ================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=0)=>Number(n||0).toLocaleString('id-ID',{maximumFractionDigits:d});
const rp=n=>'Rp'+fmt(Math.round(n||0));
const now=()=>Date.now();
const tgl=t=>new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const jam=t=>new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const isoDay=(d=0)=>{const x=new Date();x.setDate(x.getDate()+d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const uid=p=>p+'-'+Date.now().toString(36).toUpperCase().slice(-5)+Math.random().toString(36).slice(2,5).toUpperCase();
const hav=(a,b)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(b[0]-a[0]),dn=r(b[1]-a[1]);const h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const tc=s=>String(s||'').toLowerCase().replace(/(^|[\s\-(.])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const normPhone=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('62'))d='0'+d.slice(2);else if(d.startsWith('8'))d='0'+d;return d};
const kabName=id=>KABM[id]?(KABM[id].t==='kota'?'Kota ':'Kab. ')+KABM[id].n:'-';
const kabLL=id=>KABM[id]?KABM[id].ll:[-7.82,112.06];
const locText=o=>[o.desa,o.kec?'Kec. '+o.kec:'',kabName(o.kabId)].filter(Boolean).join(', ');
function sha256(str){
 const by=new TextEncoder().encode(str),K=[],H=[];let n=2,c=0;
 const fr=x=>((x-Math.floor(x))*4294967296)|0;
 while(c<64){let pr=true;for(let i=2;i*i<=n;i++)if(n%i===0){pr=false;break}if(pr){if(c<8)H[c]=fr(Math.pow(n,1/2));K[c]=fr(Math.pow(n,1/3));c++}n++}
 const l=by.length,bl=((l+9+63)>>6)<<6,m=new Uint8Array(bl);m.set(by);m[l]=0x80;
 const dv=new DataView(m.buffer);dv.setUint32(bl-4,(l*8)>>>0);dv.setUint32(bl-8,Math.floor(l*8/4294967296));
 const w=new Int32Array(64);
 for(let o=0;o<bl;o+=64){
  for(let i=0;i<16;i++)w[i]=dv.getInt32(o+i*4);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];const s0=((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3);const s1=((b>>>17)|(b<<15))^((b>>>19)|(b<<13))^(b>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
  let a=H[0],b=H[1],cc=H[2],d=H[3],e=H[4],f=H[5],g=H[6],hh=H[7];
  for(let i=0;i<64;i++){const S1=((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7));const ch=(e&f)^(~e&g);const t1=(hh+S1+ch+K[i]+w[i])|0;const S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10));const mj=(a&b)^(a&cc)^(b&cc);const t2=(S0+mj)|0;hh=g;g=f;f=e;e=(d+t1)|0;d=cc;cc=b;b=a;a=(t1+t2)|0}
  H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+cc)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+hh)|0;
 }
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]||ICONS.leaf}</svg>`;
const ib=(k,c)=>`<span class="ib ${c||''}">${ic(k)}</span>`;
const bic=t=>'b_'+t, pic=p=>'p_'+p;

/* ================== PENYIMPANAN (tahan mode Android yang memblokir storage) ================== */
const KEY='envirogo.data.v2',WKEY='envirogo.wil.v1';
const store={ok:true,get(k){try{return window.localStorage.getItem(k)}catch(e){this.ok=false;return null}},set(k,v){try{window.localStorage.setItem(k,v);return true}catch(e){this.ok=false;return false}},del(k){try{window.localStorage.removeItem(k)}catch(e){}}};
(function(){try{window.localStorage.setItem('__eg','1');window.localStorage.removeItem('__eg')}catch(e){store.ok=false}})();
function fresh(){return{v:2,members:[],session:{},settings:{poinPer100:10,tarifDriver:100,hubKabId:'3506',karbonC:0.7,permanen:0.8,forceOffline:false,helpMode:false,autoTour:true},tour:{},requests:[],batches:[],dist:[],redeem:[],tokens:[],notif:[],ledger:[],learn:{},hideInstall:{},lastSync:null}}
function load(){let s=null;try{s=JSON.parse(store.get(KEY)||'null')}catch(e){s=null}const f=fresh();s=Object.assign(f,s&&s.v===2?s:{});s.settings=Object.assign(fresh().settings,s.settings||{});return s}
let S=load();
let W=(()=>{try{return Object.assign({d:{},v:{}},JSON.parse(store.get(WKEY)||'{}'))}catch(e){return{d:{},v:{}}}})();
let warnedStore=false;
function save(){if(!store.set(KEY,JSON.stringify(S))&&!warnedStore){warnedStore=true;toast('Data tidak bisa disimpan permanen di mode ini. Buka lewat tautan https lalu pasang aplikasinya.')}}
function saveW(){store.set(WKEY,JSON.stringify(W))}

/* ================== MODEL ================== */
const me=()=>{const id=S.session&&S.session[APP];const m=id&&S.members.find(x=>x.id===id);return m&&APPS[APP].roles.includes(m.role)?m:null};
const mem=id=>S.members.find(m=>m.id===id)||{name:'(anggota)',kabId:'',desa:'-'};
const online=()=>!S.settings.forceOffline&&navigator.onLine!==false;
function addBlock(type,ref,data){
 const prev=S.ledger.length?S.ledger[S.ledger.length-1].hash:'0'.repeat(64);
 const b={i:S.ledger.length,t:now(),type,ref,data,prev,sync:false};
 b.hash=sha256([b.i,b.t,b.type,b.ref,b.data,b.prev].join('|'));
 S.ledger.push(b);return b;
}
function verifyChain(){for(let k=0;k<S.ledger.length;k++){const b=S.ledger[k];const prev=k?S.ledger[k-1].hash:'0'.repeat(64);if(b.prev!==prev||sha256([b.i,b.t,b.type,b.ref,b.data,b.prev].join('|'))!==b.hash)return k}return -1}
const COLS=['members','requests','batches','dist','redeem','tokens','ledger'];
const unsynced=()=>COLS.reduce((a,c)=>a+S[c].filter(x=>!x.sync).length,0);
function notify(to,msg,ref){if(!to)return;S.notif.push({id:uid('NTF'),to,msg,ref:ref||'',t:now(),read:false})}
const unread=()=>{const m=me();return m?S.notif.filter(n=>n.to===m.id&&!n.read).length:0};
function pointsOf(id){return S.requests.filter(r=>r.memberId===id&&r.status==='diterima').reduce((a,r)=>a+(r.points||0),0)-S.redeem.filter(r=>r.memberId===id).reduce((a,r)=>a+r.poin,0)}
function carbonOf(id){return S.tokens.reduce((a,t)=>a+t.alloc.filter(x=>x.memberId===id).reduce((s,x)=>s+x.co2,0),0)}
function stock(){const s={};Object.keys(PROD).forEach(k=>s[k]=0);S.batches.forEach(b=>{if(b.status==='selesai'&&b.qc!=='gagal')s[TECH[b.tech].p]+=b.out||0});S.dist.forEach(d=>{s[d.product]-=d.qty});return s}
function rawStock(){const s={};Object.keys(BIO).forEach(k=>s[k]=0);S.requests.forEach(r=>{if(r.status==='diterima')s[r.type]+=r.actualKg||0});S.batches.forEach(b=>{s[b.type]-=b.kg});return s}
function usedByReq(){const u={};S.batches.forEach(b=>(b.sources||[]).forEach(x=>u[x.id]=(u[x.id]||0)+x.kg));return u}
function allocate(type,kg){const used=usedByReq(),out=[];let need=kg;
 S.requests.filter(r=>r.status==='diterima'&&r.type===type).sort((a,b)=>(a.weighedAt||0)-(b.weighedAt||0)).forEach(r=>{if(need<=0)return;const rem=(r.actualKg||0)-(used[r.id]||0);if(rem<=0)return;const take=Math.min(rem,need);out.push({id:r.id,memberId:r.memberId,kg:take});need-=take});
 return out}
const co2Of=b=>(b.out||0)*S.settings.karbonC*(44/12)*S.settings.permanen;
function setStatus(r,st,extra){r.status=st;r.sync=false;(r.hist=r.hist||[]).push(Object.assign({s:st,t:now()},extra||{}))}
function gradeOf(moist,clean){if(clean==='bersih'&&moist<=20)return'A';if(clean!=='banyak'&&moist<=35)return'B';return'C'}
function getGeo(){return new Promise(res=>{if(!navigator.geolocation)return res(null);let done=false;const fin=v=>{if(!done){done=true;res(v)}};setTimeout(()=>fin(null),9000);
 try{navigator.geolocation.getCurrentPosition(p=>fin({lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy||0),t:now()}),()=>fin(null),{enableHighAccuracy:true,timeout:8000,maximumAge:60000})}catch(e){fin(null)}})}
const mapsTo=r=>r.geo?`https://www.google.com/maps/dir/?api=1&destination=${r.geo.lat},${r.geo.lng}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locText(r)+', Jawa Timur')}`;
const mapsPt=g=>`https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}`;

/* ================== WILAYAH JATIM ================== */
async function wil(kind,id){
 if(W[kind][id])return W[kind][id];
 if(!online())throw new Error('offline');
 const ctl=window.AbortController?new AbortController():null;const tm=setTimeout(()=>ctl&&ctl.abort(),10000);
 try{const r=await fetch(WAPI+(kind==='d'?'districts':'villages')+'/'+id+'.json',ctl?{signal:ctl.signal}:{});if(!r.ok)throw new Error('http');const j=await r.json();
  const arr=j.map(x=>[x.id,tc(x.name)]).sort((a,b)=>a[1].localeCompare(b[1]));W[kind][id]=arr;saveW();return arr}finally{clearTimeout(tm)}
}
function kabOpts(sel){
 const og=(label,arr)=>`<optgroup label="${label}">${arr.map(k=>`<option value="${k.id}" ${k.id===sel?'selected':''}>${kabName(k.id)}</option>`).join('')}</optgroup>`;
 return og('Klaster pilot Mataraman',J.filter(k=>k.m))+og('Kabupaten lain di Jawa Timur',J.filter(k=>!k.m&&k.t==='kab'))+og('Kota di Jawa Timur',J.filter(k=>k.t==='kota'));
}
function wilFields(px,v){v=v||{};return`<div ${H('r_wil')}><label class="f">Kabupaten/Kota (Jawa Timur)</label><select class="i" id="${px}Kab">${kabOpts(v.kabId||S.settings.hubKabId)}</select>
 <label class="f">Kecamatan</label><div id="${px}KecBox"><div class="i">Memuat…</div></div>
 <label class="f">Desa/Kelurahan</label><div id="${px}DesaBox"><div class="i">Pilih kecamatan dulu</div></div></div>`}
function wireWil(px,v){
 v=v||{};let tok=0;const kab=$('#'+px+'Kab');if(!kab)return;
 const manualDesa=val=>{$('#'+px+'DesaBox').innerHTML=`<input class="i" id="${px}DesaTxt" maxlength="50" placeholder="ketik nama desa/kelurahan" value="${esc(val||'')}">`};
 const loadDesa=async keep=>{const kec=$('#'+px+'Kec');if(!kec||!kec.value){$('#'+px+'DesaBox').innerHTML='<div class="i">Pilih kecamatan dulu</div>';return}
  const my=++tok;$('#'+px+'DesaBox').innerHTML='<div class="i">Memuat daftar desa…</div>';
  try{const L=await wil('v',kec.value);if(my!==tok)return;$('#'+px+'DesaBox').innerHTML=`<select class="i" id="${px}Desa"><option value="">— pilih desa/kelurahan —</option>${L.map(([id,n])=>`<option value="${id}" ${keep&&(v.desaId===id||(!v.desaId&&v.desa===n))?'selected':''}>${esc(n)}</option>`).join('')}</select>`}
  catch(e){if(my!==tok)return;manualDesa(keep?v.desa:'');$('#'+px+'DesaBox').insertAdjacentHTML('beforeend','<div class="sm mut">Daftar desa belum tersimpan di HP. Ketik manual.</div>')}};
 const loadKec=async keep=>{const my=++tok;$('#'+px+'KecBox').innerHTML='<div class="i">Memuat daftar kecamatan…</div>';$('#'+px+'DesaBox').innerHTML='<div class="i">Pilih kecamatan dulu</div>';
  try{const L=await wil('d',kab.value);if(my!==tok)return;
   $('#'+px+'KecBox').innerHTML=`<select class="i" id="${px}Kec"><option value="">— pilih kecamatan —</option>${L.map(([id,n])=>`<option value="${id}" ${keep&&(v.kecId===id||(!v.kecId&&v.kec===n))?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
   $('#'+px+'Kec').addEventListener('change',()=>loadDesa(false));if(keep&&$('#'+px+'Kec').value)loadDesa(true)}
  catch(e){if(my!==tok)return;$('#'+px+'KecBox').innerHTML=`<input class="i" id="${px}KecTxt" maxlength="50" placeholder="ketik nama kecamatan" value="${esc(keep?v.kec||'':'')}"><div class="sm mut">Tanpa sinyal: daftar kecamatan belum tersimpan. Ketik manual; daftar dimuat otomatis saat ada sinyal.</div>`;manualDesa(keep?v.desa:'')}};
 kab.addEventListener('change',()=>loadKec(false));loadKec(!!v.kabId&&kab.value===v.kabId);
}
function readWil(px){
 const kabId=($('#'+px+'Kab')||{}).value;if(!kabId){toast('Pilih kabupaten/kota.');return null}
 let kecId='',kec='',desaId='',desa='';
 const ks=$('#'+px+'Kec'),kt=$('#'+px+'KecTxt'),ds=$('#'+px+'Desa'),dt=$('#'+px+'DesaTxt');
 if(ks){kecId=ks.value;kec=kecId?ks.options[ks.selectedIndex].text:''}else if(kt)kec=kt.value.trim();else{toast('Tunggu daftar kecamatan selesai dimuat.');return null}
 if(!kec){toast('Pilih/isi kecamatan.');return null}
 if(ds){desaId=ds.value;desa=desaId?ds.options[ds.selectedIndex].text:''}else if(dt)desa=dt.value.trim();else{toast('Tunggu daftar desa selesai dimuat.');return null}
 if(!desa){toast('Pilih/isi desa/kelurahan.');return null}
 return{kabId,kecId,kec,desaId,desa};
}

/* ================== UI HELPERS ================== */
let toastT;
function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3000)}
function openSheet(html){$('#sheet').innerHTML='<div class="grab"></div>'+html;$('#sheetWrap').classList.add('on')}
function closeSheet(){$('#sheetWrap').classList.remove('on');$('#sheet').innerHTML=''}
let confirmCb=null;
function ask(title,msg,yes,cb,danger){confirmCb=cb;openSheet(`<h3>${esc(title)}</h3><p class="mut">${msg}</p><div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo" ${H('sh_no')}>Batal</button><button class="btn ${danger?'d':'p'}" data-act="sheetYes" ${H('sh_yes')}>${esc(yes)}</button></div>`)}
function showHelp(k){const h=HELP[k]||['Tombol','Belum ada penjelasan.'];$('#helpPop').innerHTML=`<div class="grab"></div><div class="row" style="align-items:flex-start">${ib('help')}<div><h3>${esc(h[0])}</h3><p>${esc(h[1])}</p></div></div><button class="btn p full mt" data-act="helpClose">Mengerti</button>`;$('#helpWrap').classList.add('on')}
function H(k){return`data-help="${k}"`}
const empty=(k,t,s)=>`<div class="empty">${ib(k,'l')}<p class="b" style="margin:4px 0 0">${t}</p><p class="sm">${s||''}</p></div>`;
const bioOpts=sel=>Object.keys(BIO).map(k=>`<option value="${k}" ${k===sel?'selected':''}>${BIO[k].n}</option>`).join('');
const offBanner=()=>(store.ok?'':`<div class="off" style="background:var(--bad)">${ic('alert')}<span>Penyimpanan diblokir di mode ini, data hilang saat ditutup. Buka lewat tautan https lalu pasang aplikasinya.</span></div>`)+(online()?'':`<div class="off">${ic('wifioff')}<span>Tanpa sinyal. Semua tetap bisa dipakai; ${unsynced()} data menunggu dikirim.</span></div>`);
function tracker(r){const st=['menunggu','dijadwalkan','dijemput','diterima'];const i=st.indexOf(r.status);
 if(i<0)return`<span class="badge st-${r.status}">${STAT[r.status]}</span>`;
 return`<div class="track">${st.map((s,k)=>`<div class="${k<=i?'on':''}"></div>`).join('')}</div><div class="tlab"><span>Diajukan</span><span>Dijadwalkan</span><span>Dijemput</span><span>Ditimbang</span></div>`}
const estText=(type,kg)=>BIO[type].t.map(t=>{const T=TECH[t],P=PROD[T.p];return`${P.n} ${fmt(kg/1000*T.y[0],1)}–${fmt(kg/1000*T.y[1],1)} ${P.u}`}).join(' atau ');
const big=(k,t,s,act,arg,help,hl,tour)=>`<button class="big ${hl?'hl':''}" data-act="${act}" ${arg?`data-arg="${arg}"`:''} ${H(help)} ${tour?`data-tour="${help}"`:''}>${ib(k)}<b>${t}</b><span class="t">${s}</span></button>`;
const reqItem=(r,sub)=>`<button class="it" data-act="go" data-arg="/detail?id=${r.id}" ${H('r_item')}>${ib(bic(r.type))}<div class="grow"><b>${BIO[r.type].n}</b><div class="sm mut">${sub||`${fmt(r.actualKg||r.kg)} kg · ${esc(r.desa)} · ${tgl(r.created)}`}</div></div><span class="badge st-${r.status}">${STAT[r.status]}</span></button>`;
const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
const installCard=()=>standalone()||S.hideInstall[APP]?'':`<div class="card blue row">${ib('install')}<div class="grow"><b>Pasang enviro.go ${APPS[APP].n}</b><div class="sm mut">Agar terbuka seperti aplikasi dan tetap jalan tanpa sinyal.</div><div class="row mt"><button class="btn p sm" data-act="install" ${H('h_install')}>Pasang</button><button class="btn o sm" data-act="hideInstall">Nanti</button></div></div></div>`;

/* ================== ROUTER (tidak bergantung hashchange) ================== */
const AUTH=['/welcome','/masuk','/daftar'];
const NAV={
 petani:[['/home','Beranda','home'],['/setor','Setor','plus'],['/riwayat','Status','list'],['/poin','Poin','gift'],['/akun','Akun','user']],
 driver:[['/home','Beranda','home'],['/rute','Rute','route'],['/riwayat','Riwayat','list'],['/akun','Akun','user']],
 hub:[['/home','Beranda','home'],['/timbang','Timbang','scale'],['/proses','Proses','flask'],['/distribusi','Distribusi','box'],['/akun','Akun','user']],
 pemantau:[['/home','Dasbor','chart'],['/karbon','Karbon','carbon'],['/ledger','Ledger','chain'],['/lacak','Lacak','search'],['/akun','Akun','user']]
};
const COMMON=['/home','/akun','/sinkron','/panduan','/belajar','/detail','/notif'];
const ALLOW={petani:['/setor','/riwayat','/poin','/ussd'],driver:['/rute','/riwayat'],hub:['/timbang','/proses','/distribusi','/anggota','/dasbor','/ledger','/kalkulator','/karbon','/lacak','/batch'],pemantau:['/dasbor','/ledger','/kalkulator','/karbon','/lacak','/anggota','/batch']};
const allowed=(role,p)=>COMMON.includes(p)||(ALLOW[role]||[]).includes(p);
function split(h){h=String(h||'').replace(/^#/,'')||'/home';const [p,q]=h.split('?');const prm={};(q||'').split('&').forEach(x=>{if(x){const [a,b]=x.split('=');prm[a]=decodeURIComponent(b||'')}});return{p,prm,raw:h}}
const hashNow=()=>{try{return location.hash}catch(e){return''}};
let ROUTE=split(hashNow());let STACK=[ROUTE.raw];
function go(p,replace){ROUTE=split(p);if(replace)STACK[STACK.length-1]=ROUTE.raw;else STACK.push(ROUTE.raw);if(STACK.length>30)STACK=STACK.slice(-30);
 try{if(replace)history.replaceState(null,'','#'+ROUTE.raw);else history.pushState(null,'','#'+ROUTE.raw)}catch(e){}
 render()}
function navGo(p){STACK=p==='/home'?['/home']:['/home',p];ROUTE=split(p);try{history.replaceState(null,'','#'+p)}catch(e){}render()}
window.addEventListener('popstate',()=>{ROUTE=split(hashNow());if(STACK.length>1)STACK.pop();render()});
let curKey='';
function render(){
 closeSheet();$('#helpWrap').classList.remove('on');$('#tour').classList.remove('on');
 document.body.classList.toggle('help',!!S.settings.helpMode);
 const m=me();let p=ROUTE.p,prm=ROUTE.prm;
 if(!m){if(!AUTH.includes(p))p='/welcome'}else{if(AUTH.includes(p))p='/home';if(!VIEWS[p]||!allowed(m.role,p))p='/home'}
 const fn=VIEWS[p]||VIEWS['/home'];
 const u=unsynced(),on=online(),nu=unread();
 $('#top').innerHTML=`<div class="logo">${ic('leaf')}<span>enviro<b>.go</b></span></div><span class="chip appchip">${APPS[APP].n}</span><div class="sp"></div>`+
  (m?`${m.role==='petani'||m.role==='driver'?`<button class="iconbtn" data-act="go" data-arg="/notif" ${H('bell')} aria-label="Notifikasi">${ic('bell')}${nu?`<span class="nb">${nu}</span>`:''}</button>`:''}<button class="iconbtn" data-act="go" data-arg="/sinkron" ${H('syncDot')} aria-label="Sinkronisasi"><span class="dot" style="background:${!on?'#9aa29d':u?'#ffd166':'#7ee2a1'}"></span></button>`:'')+
  `<button class="iconbtn ${S.settings.helpMode?'on':''}" data-act="helpToggle" ${H('helpToggle')} aria-label="Panduan">${ic('help')}</button>`;
 const nav=m?NAV[m.role]:[];
 $('#nav').style.display=nav.length?'flex':'none';
 $('#nav .in').innerHTML=nav.map(([r,l,i])=>`<button class="${r===p?'act':''}" data-act="nav" data-arg="${r}" ${H('nav:'+r)}>${ic(i)}<span>${l}</span></button>`).join('');
 try{$('#view').innerHTML=fn(prm)}catch(err){console.error(err);$('#view').innerHTML=empty('alert','Terjadi kesalahan tampilan',esc(err.message))}
 window.scrollTo(0,0);
 try{if(fn.after)fn.after(prm)}catch(err){console.error(err)}
 curKey=APP+p;
 if(m&&S.settings.autoTour&&!S.tour[curKey])setTimeout(()=>startTour(false),400);
}

/* ================== TUR ================== */
let TT={els:[],i:0};
function startTour(force){const els=[...document.querySelectorAll('#view [data-tour]')].filter(e=>e.offsetParent!==null);if(!els.length){if(force)toast('Tidak ada tur untuk layar ini.');return}TT={els,i:0};$('#tour').classList.add('on');tourShow()}
function tourShow(){const el=TT.els[TT.i];if(!el){tourEnd();return}el.scrollIntoView({block:'center'});
 setTimeout(()=>{const r=el.getBoundingClientRect(),hole=$('#tour .hole'),tip=$('#tour .tip');
  hole.style.cssText=`left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px`;
  const h=HELP[el.dataset.tour]||['',''];
  tip.innerHTML=`<div class="sm mut">Tur ${TT.i+1}/${TT.els.length}</div><h3>${esc(h[0])}</h3><p>${esc(h[1])}</p><div class="row mt"><button class="btn o sm" data-act="tourOff">Matikan tur</button><div class="grow"></div><button class="btn s sm" data-act="tourSkip">Lewati</button><button class="btn p sm" data-act="tourNext">${TT.i===TT.els.length-1?'Selesai':'Lanjut'}</button></div>`;
  const below=r.bottom+190<window.innerHeight;tip.style.top=below?(r.bottom+16)+'px':'auto';tip.style.bottom=below?'auto':(window.innerHeight-r.top+16)+'px'},120)}
function tourEnd(){$('#tour').classList.remove('on');S.tour[curKey]=1;save()}

/* ================== VIEWS: AKSES ================== */
const VIEWS={};
let REG={role:APP==='hub'?'hub':APP};
VIEWS['/welcome']=()=>{const a=APPS[APP];return`<div class="ob">${offBanner()}<div class="c">${ib(a.ic,'xl')}</div><h1 class="c" style="margin-top:12px">enviro.go ${a.n}</h1><p class="c mut">${a.desc}</p>
 <div class="card"><ol class="steps">${a.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>
 <button class="btn p full" data-act="go" data-arg="/masuk" ${H('w_masuk')}>${ic('lock')} Masuk</button>
 <button class="btn s full mt" data-act="go" data-arg="/daftar" ${H('w_daftar')}>${ic('user')} Daftar akun baru</button>
 <button class="btn o full mt" data-act="demoLogin" ${H('w_demo')}>${ic('test')} Coba dengan akun demo</button>
 <p class="sm mut c" style="margin-top:14px">Tetap bisa dipakai tanpa sinyal. Ketuk <b>?</b> di kanan atas untuk melihat fungsi setiap tombol.<br><a href="../index.html">Aplikasi enviro.go lainnya</a></p></div>`};
VIEWS['/masuk']=()=>`${offBanner()}<button class="btn o sm" data-act="back">${ic('back')} Kembali</button><h1 style="margin-top:12px">Masuk</h1><p class="mut">Masuk ke enviro.go ${APPS[APP].n} dengan nomor HP dan PIN.</p>
 <label class="f">Nomor HP</label><input class="i" id="lPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="0812xxxxxxxx" ${H('l_phone')}>
 <label class="f">PIN</label><input class="i" id="lPin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" placeholder="4–6 angka" ${H('l_pin')}>
 <button class="btn p full" style="margin-top:16px" data-act="login" ${H('l_go')}>Masuk</button>
 <div class="row between mt"><button class="btn o sm" data-act="forgot" ${H('l_forgot')}>Lupa PIN?</button><button class="btn s sm" data-act="go" data-arg="/daftar" ${H('w_daftar')}>Belum punya akun? Daftar</button></div>`;
VIEWS['/daftar']=()=>`${offBanner()}<button class="btn o sm" data-act="back">${ic('back')} Kembali</button><h1 style="margin-top:12px">Daftar akun</h1><p class="mut">Tahap 1: registrasi dan pemetaan anggota.</p>
 ${APP==='hub'?`<label class="f">Jenis akun</label><div class="grid2">${['hub','pemantau'].map(k=>`<button class="tile ${REG.role===k?'sel':''}" data-act="regRole" data-arg="${k}" ${H('r_role')}>${ib(ROLES[k].ic)}<small>${ROLES[k].n}</small></button>`).join('')}</div>`:''}
 <label class="f">Nama panggilan</label><input class="i" id="rName" maxlength="40" placeholder="contoh: Pak Slamet" ${H('r_name')}>
 <label class="f">Nomor HP</label><input class="i" id="rPhone" type="tel" inputmode="tel" maxlength="16" placeholder="0812xxxxxxxx" ${H('l_phone')}>
 <div class="grid2"><div><label class="f">Buat PIN</label><input class="i" id="rPin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" placeholder="4–6 angka" ${H('l_pin')}></div><div><label class="f">Ulangi PIN</label><input class="i" id="rPin2" type="password" inputmode="numeric" maxlength="6" ${H('l_pin')}></div></div>
 ${wilFields('r',{kabId:S.settings.hubKabId})}
 <button class="btn p full" style="margin-top:16px" data-act="register" ${H('r_go')}>Daftar & masuk</button>
 <p class="sm mut c mt">Sudah punya akun? <a href="#/masuk" data-act="go" data-arg="/masuk">Masuk</a></p>`;
VIEWS['/daftar'].after=()=>wireWil('r',{kabId:S.settings.hubKabId});

/* ================== VIEWS: BERANDA ================== */
VIEWS['/home']=()=>{const m=me();if(m.role==='pemantau')return VIEWS['/dasbor']();if(m.role==='driver')return homeDriver(m);if(m.role==='hub')return homeHub(m);
 const pts=pointsOf(m.id),mine=S.requests.filter(x=>x.memberId===m.id).sort((a,b)=>b.created-a.created),last=mine[0];
 const kgOk=mine.filter(x=>x.status==='diterima').reduce((a,x)=>a+x.actualKg,0),co2=carbonOf(m.id);
 return offBanner()+installCard()+`<p class="mut" style="margin:0">Halo,</p><h1 style="margin-top:0">${esc(m.name)}</h1>
 <div class="card g"><div class="row between"><div><div class="sm" style="opacity:.85">Poin saya</div><div class="stat">${fmt(pts)}</div></div><div style="text-align:right"><div class="sm" style="opacity:.85">Biomassa tidak dibakar</div><div class="stat">${fmt(kgOk)} kg</div></div></div>${co2?`<div class="sm" style="opacity:.9;margin-top:6px">Bagian kredit karbon (estimasi): <b>${fmt(co2,1)} kg CO₂e</b></div>`:''}</div>
 <div class="grid2">
  ${big('plus','Setor Biomassa','Ajukan penjemputan','go','/setor','h_setor',true,true)}
  ${big('repeat','Ulangi Setoran','Pakai setoran terakhir','repeatLast','','h_repeat',false,true)}
  ${big('truck','Status Jemput',`${mine.filter(x=>['menunggu','dijadwalkan','dijemput'].includes(x.status)).length} sedang berjalan`,'go','/riwayat','h_status')}
  ${big('gift','Tukar Poin','Kompos, POC, biochar','go','/poin','h_poin')}
  ${big('phone','SMS / USSD','Tanpa internet','go','/ussd','h_ussd')}
  ${big('play','Belajar','Materi singkat','go','/belajar','h_belajar',false,true)}
 </div>
 <h2>Setoran terakhir</h2>`+(last?`<button class="card" style="width:100%;text-align:left;cursor:pointer" data-act="go" data-arg="/detail?id=${last.id}" ${H('h_last')}><div class="row">${ib(bic(last.type))}<div class="grow"><b>${BIO[last.type].n}</b><div class="sm mut">${fmt(last.actualKg||last.kg)} kg · ${esc(last.desa)}</div></div><span class="badge st-${last.status}">${STAT[last.status]}</span></div>${tracker(last)}</button>`:empty('b_jerami','Belum ada setoran','Ketuk "Setor Biomassa" untuk mulai.'))};
function homeDriver(m){
 const pend=S.requests.filter(r=>r.status==='menunggu'),sch=S.requests.filter(r=>r.status==='dijadwalkan'),done=S.requests.filter(r=>r.driverId===m.id&&['dijemput','diterima','ditolak'].includes(r.status));
 const kg=done.reduce((a,r)=>a+(r.pickedKg||0),0);const byK={};pend.forEach(r=>byK[r.kabId]=(byK[r.kabId]||0)+r.kg);
 return offBanner()+installCard()+`<h1>Halo, ${esc(m.name)}</h1>
 <div class="grid2"><div class="card"><div class="sm mut">Menunggu dijadwalkan</div><div class="stat">${pend.length}</div><div class="sm">${fmt(pend.reduce((a,r)=>a+r.kg,0))} kg</div></div>
 <div class="card"><div class="sm mut">Titik terjadwal</div><div class="stat">${sch.length}</div><div class="sm">${fmt(sch.reduce((a,r)=>a+r.kg,0))} kg</div></div></div>
 <div class="card g"><div class="row">${ib('r_driver')}<div><div class="sm" style="opacity:.85">Pendapatan jasa (estimasi)</div><div class="stat">${rp(kg*S.settings.tarifDriver)}</div><div class="sm" style="opacity:.85">${fmt(kg)} kg dijemput · tarif ${rp(S.settings.tarifDriver)}/kg</div></div></div></div>
 <button class="btn p full" data-act="go" data-arg="/rute" ${H('dh_rute')} data-tour="dh_rute">${ic('route')} Buka rute & jadwal</button>
 ${Object.keys(byK).length?`<h2>Antrean per klaster</h2><div class="card">${Object.keys(byK).map(k=>`<div class="row between sm" style="padding:4px 0"><span>${kabName(k)}</span><b>${fmt(byK[k])} kg</b></div>`).join('')}</div>`:''}
 <div class="grid2 mt">${big('play','Belajar','Rute & kewirausahaan','go','/belajar','h_belajar')}${big('book','Panduan','Cara pakai','go','/panduan','ak_panduan')}</div>`}
function homeHub(m){
 const rq=S.requests,c=s=>rq.filter(r=>r.status===s).length;
 const st=[['Registrasi & pemetaan anggota',S.members.length,'/anggota'],['Input biomassa & permintaan',c('menunggu'),'/timbang'],['Penjadwalan penjemputan',c('dijadwalkan'),'/timbang'],['Penimbangan & klasifikasi',c('dijemput'),'/timbang'],['Prapengolahan & pengolahan SOP',S.batches.filter(b=>b.status==='berjalan').length,'/proses'],['Pencatatan output, batch, mutu',S.batches.filter(b=>b.status==='selesai').length,'/proses'],['Distribusi komunitas & pasar',S.dist.length,'/distribusi']];
 return offBanner()+installCard()+`<h1>Hub ${esc(kabName(S.settings.hubKabId))}</h1><p class="mut">Halo ${esc(m.name)}. Alur 7 tahap, ketuk tahap untuk membukanya.</p>
 <div class="pipe" data-tour="hh_stage">${st.map((s,i)=>`<button data-act="go" data-arg="${s[2]}" ${H('hh_stage')}><span class="n">${i+1}</span><span>${s[0]}</span><span class="c">${s[1]}</span></button>`).join('')}</div>
 <div class="grid3 mt">${[['users','Anggota','/anggota','hh_anggota'],['chart','KPI','/dasbor','hh_dasbor'],['carbon','Karbon','/karbon','hh_karbon'],['chain','Ledger','/ledger','hh_ledger'],['search','Lacak','/lacak','hh_lacak'],['play','Belajar','/belajar','h_belajar']].map(x=>`<button class="tile" data-act="go" data-arg="${x[2]}" ${H(x[3])}>${ib(x[0])}<small>${x[1]}</small></button>`).join('')}</div>`}

/* ================== VIEWS: PETANI ================== */
let F={type:null,kg:0,unit:'kg',loc:null,locEdit:false,geo:null};
VIEWS['/setor']=()=>{const m=me(),loc=F.loc||m;
 return offBanner()+`<h1>Setor biomassa</h1>
 <div class="row between"><h3 style="margin:0">1. Pilih jenis</h3><button class="btn s sm" data-act="voice" ${H('s_voice')} data-tour="s_voice">${ic('mic')} Suara</button></div>
 <div class="grid3 mt" data-tour="s_type">${Object.keys(BIO).map(k=>`<button class="tile ${F.type===k?'sel':''}" data-act="pickType" data-arg="${k}" ${H('s_type')}>${ib(bic(k))}<small>${BIO[k].n}</small></button>`).join('')}</div>
 <h3 style="margin-top:16px">2. Perkiraan jumlah</h3>
 <div class="card"><div class="chips" style="justify-content:center">${['kg','karung'].map(u=>`<button class="${F.unit===u?'sel':''}" data-act="setUnit" data-arg="${u}" ${H('s_unit')}>${u==='kg'?'Kilogram':'Karung (±20 kg)'}</button>`).join('')}</div>
 <div class="row" style="justify-content:center;margin-top:8px"><button class="btn o" data-act="addKg" data-arg="-1" ${H('s_minus')} aria-label="kurangi">−</button><div class="kg" id="kgShow"></div><button class="btn o" data-act="addKg" data-arg="1" ${H('s_plus')} aria-label="tambah">+</button></div>
 <div class="chips" style="justify-content:center" data-tour="s_chip">${[50,100,250,500,1000].map(v=>`<button data-act="setKg" data-arg="${v}" ${H('s_chip')}>${v} kg</button>`).join('')}</div>
 <label class="f">atau ketik (kg)</label><input class="i" id="kgInput" type="number" inputmode="numeric" min="1" max="20000" ${H('s_kg')}>
 <div class="sm mut" id="estBox" style="margin-top:8px"></div></div>
 <h3>3. Lokasi & waktu</h3>
 <div class="card">${F.locEdit?wilFields('s',loc):`<div class="row">${ib('pin','s')}<div class="grow"><b>${esc(loc.desa)}</b><div class="sm mut">${esc(locText(loc))}</div></div><button class="btn s sm" data-act="locEdit" ${H('s_loc')}>Ubah</button></div>`}
 <div class="row mt">${ib('gps','s')}<div class="grow sm" id="geoTxt">${F.geo?`Titik GPS tersimpan (±${F.geo.acc} m)`:'Titik GPS belum direkam (opsional)'}</div><button class="btn o sm" data-act="setorGeo" ${H('s_gps')}>${F.geo?'Ulangi':'Rekam'}</button></div></div>
 <label class="f">Siap dijemput tanggal</label><input class="i" type="date" id="sDate" value="${F.date||isoDay(1)}" min="${isoDay(0)}" ${H('s_date')}>
 <label class="f">Catatan untuk driver (opsional)</label><input class="i" id="sNote" maxlength="80" placeholder="contoh: tumpukan di pinggir sawah utara" value="${esc(F.note||'')}" ${H('s_note')}>
 <button class="btn p full" style="margin-top:16px" data-act="submitSetor" ${H('s_submit')} data-tour="s_submit">${ic('check')} Ajukan penjemputan</button>`};
VIEWS['/setor'].after=()=>{updSetor();$('#kgInput').addEventListener('input',e=>{F.kg=Math.max(0,Math.min(20000,Math.round(+e.target.value||0)));updSetor(true)});
 ['sDate','sNote'].forEach(id=>$('#'+id).addEventListener('input',e=>{F[id==='sDate'?'date':'note']=e.target.value}));
 if(F.locEdit)wireWil('s',F.loc||me())};
function updSetor(fromInput){const s=$('#kgShow');if(!s)return;
 s.textContent=F.unit==='karung'?`${fmt(F.kg/KARUNG,1)} karung`:`${fmt(F.kg)} kg`;
 if(!fromInput)$('#kgInput').value=F.kg||'';
 document.querySelectorAll('[data-act="setKg"]').forEach(b=>b.classList.toggle('sel',+b.dataset.arg===F.kg));
 const p=Math.round(F.kg/100*S.settings.poinPer100);
 $('#estBox').innerHTML=F.type&&F.kg?`Perkiraan hasil olahan: ${estText(F.type,F.kg)}.<br>Perkiraan poin (mutu B): <b>${fmt(p)}</b>. Poin pasti dihitung setelah ditimbang di hub.`:'Pilih jenis dan jumlah untuk melihat perkiraan hasil olahan dan poin.'}

VIEWS['/detail']=prm=>{
 const r=S.requests.find(x=>x.id===prm.id);if(!r)return empty('search','Data tidak ditemukan','')+`<button class="btn o full" data-act="back" ${H('d_back')}>Kembali</button>`;
 const blk=S.ledger.filter(b=>b.ref===r.id),m=me(),bs=S.batches.filter(b=>(b.sources||[]).some(x=>x.id===r.id));
 const drv=r.driverId?mem(r.driverId):null;
 return`<button class="btn o sm" data-act="back" ${H('d_back')}>${ic('back')} Kembali</button>
 <div class="card" style="margin-top:12px"><div class="row">${ib(bic(r.type),'l')}<div class="grow"><h3>${BIO[r.type].n}</h3><div class="sm mut mono">${r.id} · via ${esc(r.channel)}</div></div><span class="badge st-${r.status}">${STAT[r.status]}</span></div>${tracker(r)}</div>
 <div class="card"><table class="t">
 <tr><th>Pemilik</th><td>${esc(mem(r.memberId).name)}</td></tr>
 <tr><th>Perkiraan</th><td>${fmt(r.kg)} kg</td></tr>
 ${r.pickedKg?`<tr><th>Dimuat driver</th><td>${fmt(r.pickedKg)} kg${drv?' · '+esc(drv.name):''}${r.pickedGeo?` · <a href="${mapsPt(r.pickedGeo)}" target="_blank" rel="noopener">lokasi jemput</a>`:''}${r.geoFar?`<div class="warnline">Lokasi jemput berjarak ±${fmt(r.geoFar)} m dari titik petani</div>`:''}</td></tr>`:''}
 ${r.actualKg?`<tr><th>Berat timbang</th><td>${fmt(r.actualKg)} kg · mutu ${r.grade} · kadar air ${r.moist}%${(r.flags||[]).map(f=>`<div class="warnline">${esc(f)}</div>`).join('')}</td></tr><tr><th>Poin</th><td><b>+${fmt(r.points)}</b></td></tr>`:''}
 <tr><th>Lokasi</th><td>${esc(locText(r))}${r.geo?` · <a href="${mapsPt(r.geo)}" target="_blank" rel="noopener">titik GPS</a>`:''}</td></tr>
 <tr><th>Siap jemput</th><td>${tgl(r.date)}</td></tr>
 ${r.sched?`<tr><th>Jadwal</th><td>${tgl(r.sched.date)} · Rit ${r.sched.trip} · urutan ${r.sched.order} · ${KENDARAAN[r.sched.veh].n}${drv?' · driver '+esc(drv.name):''}</td></tr>`:''}
 ${r.note?`<tr><th>Catatan</th><td>${esc(r.note)}</td></tr>`:''}
 <tr><th>Jalur olahan</th><td>${BIO[r.type].t.map(t=>TECH[t].n).join(' / ')}</td></tr>
 ${bs.length?`<tr><th>Diolah di</th><td>${bs.map(b=>`${esc(b.id)}: ${TECH[b.tech].n} (${fmt(b.sources.find(x=>x.id===r.id).kg)} kg)${b.status==='selesai'?` → ${fmt(b.out,1)} ${PROD[TECH[b.tech].p].u} ${PROD[TECH[b.tech].p].n}`:' · berjalan'}`).join('<br>')}</td></tr>`:''}
 <tr><th>Terkirim</th><td>${r.sync?'Sudah':'Menunggu sinyal'}</td></tr></table></div>
 <h2>Riwayat</h2><div class="card">${(r.hist||[]).map(h=>`<div class="row between sm" style="padding:4px 0"><span>${STAT[h.s]||h.s}</span><span class="mut">${jam(h.t)}</span></div>`).join('')}</div>
 ${blk.length?`<h2>Jejak ledger</h2><div class="card">${blk.map(b=>`<div class="sm"><b>${b.type}</b> · ${jam(b.t)}</div><div class="mono mut">${b.hash.slice(0,32)}…</div>`).join('<div class="hr"></div>')}</div>`:''}
 ${r.status==='menunggu'&&m&&r.memberId===m.id?`<button class="btn d full" data-act="cancelReq" data-arg="${r.id}" ${H('d_cancel')}>Batalkan setoran</button>`:''}`};

VIEWS['/riwayat']=()=>{const m=me();
 if(m.role==='driver'){const done=S.requests.filter(r=>r.driverId===m.id&&['dijemput','diterima','ditolak'].includes(r.status)).sort((a,b)=>(b.pickedAt||0)-(a.pickedAt||0));const kg=done.reduce((a,r)=>a+(r.pickedKg||0),0);
  return`<h1>Riwayat jemput</h1><div class="card g"><div class="sm" style="opacity:.85">Total dijemput</div><div class="stat">${fmt(kg)} kg</div><div class="sm">${rp(kg*S.settings.tarifDriver)} pendapatan jasa (estimasi)</div></div>
  <div class="list">${done.map(r=>reqItem(r,`${esc(mem(r.memberId).name)} · ${fmt(r.pickedKg)} kg · ${r.pickedAt?jam(r.pickedAt):''}`)).join('')||empty('truck','Belum ada penjemputan','Buka Rute untuk mulai.')}</div>`}
 const mine=S.requests.filter(r=>r.memberId===m.id).sort((a,b)=>b.created-a.created);
 return`<h1>Status setoran</h1><div class="list">${mine.map(r=>reqItem(r)).join('')||empty('b_jerami','Belum ada setoran','')}</div>`};

VIEWS['/poin']=()=>{const m=me(),pts=pointsOf(m.id),stk=stock(),mine=S.redeem.filter(r=>r.memberId===m.id).sort((a,b)=>b.t-a.t),co2=carbonOf(m.id);
 return`<h1>Poin & penukaran</h1><div class="card g"><div class="sm" style="opacity:.85">Saldo poin</div><div class="stat">${fmt(pts)}</div><div class="sm" style="opacity:.85">${S.settings.poinPer100} poin per 100 kg (mutu B). Mutu A ×1,2 · mutu C ×0,6</div></div>
 <div class="card row">${ib('carbon')}<div class="grow"><b>Kredit karbon saya (estimasi)</b><div class="sm mut">${fmt(co2,1)} kg CO₂e dari biochar yang berasal dari setoran Anda. Nilai rupiah mengikuti harga pasar karbon setelah terverifikasi.</div></div></div>
 <h2>Katalog</h2>${Object.keys(KATALOG).map(k=>{const c=KATALOG[k],avail=!c.p||stk[c.p]>=c.q,ok=pts>=c.poin&&avail;
 return`<div class="card row">${ib(c.ic)}<div class="grow"><b>${c.n}</b><div class="sm mut">${c.poin} poin${c.p?` · stok hub ${fmt(stk[c.p])} ${PROD[c.p].u}`:''}</div>${!avail?'<div class="warnline">Stok hub belum cukup</div>':''}</div><button class="btn p sm" data-act="redeem" data-arg="${k}" ${ok?'':'disabled'} ${H('p_redeem')}>Tukar</button></div>`}).join('')}
 <h2>Riwayat tukar</h2>${mine.map(r=>`<div class="card row between"><div><b>${esc(r.item)}</b><div class="sm mut">${jam(r.t)} · -${r.poin} poin</div></div><span class="badge ${r.status==='diserahkan'?'st-diterima':'st-dijadwalkan'}">${r.status}</span></div>`).join('')||'<p class="mut sm">Belum ada penukaran.</p>'}`};

VIEWS['/notif']=()=>{const m=me(),L=S.notif.filter(n=>n.to===m.id).sort((a,b)=>b.t-a.t);
 return`<h1>Notifikasi</h1>${L.map(n=>`<div class="card row" style="${n.read?'':'border-color:var(--g2)'}">${ib('bell','s')}<div class="grow"><div class="${n.read?'':'b'}">${esc(n.msg)}</div><div class="sm mut">${jam(n.t)}</div></div>${n.ref&&/^STR-/.test(n.ref)?`<button class="btn s sm" data-act="go" data-arg="/detail?id=${n.ref}">Lihat</button>`:''}</div>`).join('')||empty('bell','Belum ada notifikasi','')}`};
VIEWS['/notif'].after=()=>{const m=me();let ch=false;S.notif.forEach(n=>{if(n.to===m.id&&!n.read){n.read=true;ch=true}});if(ch){save();const nb=document.querySelector('#top .nb');if(nb)nb.remove()}};

let U={scr:'idle',buf:'',ctx:{}};const USSD_CODE='*155#',UK=Object.keys(BIO);
VIEWS['/ussd']=()=>`<h1>Layanan SMS / USSD</h1><p class="mut">Simulasi kanal tanpa internet untuk HP biasa. Kode ${USSD_CODE} adalah contoh.</p>
 <div class="phone"><div class="scr" id="uScr"></div><div class="keys">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(k=>`<button data-act="ussdKey" data-arg="${k}" ${H('u_key')}>${k}</button>`).join('')}<button class="k3" data-act="ussdReset" ${H('u_reset')}>Batal</button><button data-act="ussdKey" data-arg="DEL" ${H('u_key')}>⌫</button><button class="k2" data-act="ussdSend" ${H('u_send')} data-tour="u_send">Kirim</button></div></div>
 <h2>Format SMS</h2><div class="card"><p class="sm">Kirim ke nomor layanan koperasi: <b>SETOR JENIS KG</b><br>Jenis: JERAMI, SEKAM, TONGKOL, BAGASSE, KOPI, KAKAO, CAMPURAN<br>Contoh: <span class="mono">SETOR JERAMI 500</span> · Cek poin: <span class="mono">POIN</span></p>
 <input class="i" id="smsIn" placeholder="SETOR JERAMI 500" ${H('u_sms')}><button class="btn p full mt" data-act="smsSend" ${H('u_smsSend')}>Kirim SMS (simulasi)</button><div id="smsOut" class="sm" style="margin-top:8px"></div></div>`;
VIEWS['/ussd'].after=()=>uDraw();
function uDraw(){const s=$('#uScr');if(!s)return;let t='';
 if(U.scr==='idle')t=`Ketik ${USSD_CODE}\nlalu tekan Kirim\n\n> ${U.buf}`;
 else if(U.scr==='menu')t=`enviro.go\n1. Setor biomassa\n2. Cek poin\n3. Status jemput\n0. Keluar\n\n> ${U.buf}`;
 else if(U.scr==='jenis')t=`Pilih jenis:\n${UK.map((k,i)=>`${i+1}. ${BIO[k].n}`).join('\n')}\n\n> ${U.buf}`;
 else if(U.scr==='kg')t=`${BIO[U.ctx.type].n}\nPerkiraan berat (kg):\n\n> ${U.buf}`;
 else if(U.scr==='ok')t=`Setor ${BIO[U.ctx.type].n} ${fmt(U.ctx.kg)} kg\ndari ${me().desa}?\n1. Ya\n2. Tidak\n\n> ${U.buf}`;
 else t=U.msg+'\n\n(tekan Batal untuk selesai)';
 s.textContent=t}

/* ================== VIEWS: DRIVER ================== */
let RT={veh:'pickup',date:isoDay(1)};
VIEWS['/rute']=()=>{
 const pend=S.requests.filter(r=>r.status==='menunggu'),sch=S.requests.filter(r=>r.status==='dijadwalkan'&&r.sched);
 const trips={};sch.forEach(r=>{const k=r.sched.date+'#'+String(r.sched.trip).padStart(3,'0');(trips[k]=trips[k]||[]).push(r)});
 const hubLL=kabLL(S.settings.hubKabId),hubTxt=kabName(S.settings.hubKabId)+', Jawa Timur',tk=Object.keys(trips).sort();
 return offBanner()+`<h1>Rute penjemputan</h1>
 <div class="card"><label class="f" style="margin-top:0">Kendaraan</label><select class="i" id="rVeh" ${H('ru_vehicle')}>${Object.keys(KENDARAAN).map(k=>`<option value="${k}" ${RT.veh===k?'selected':''}>${KENDARAAN[k].n} (${fmt(KENDARAAN[k].c)} kg)</option>`).join('')}</select>
 <label class="f">Tanggal</label><input class="i" type="date" id="rDate" value="${RT.date}" ${H('ru_date')}>
 <p class="sm mut">${pend.length} permintaan menunggu (${fmt(pend.reduce((a,r)=>a+r.kg,0))} kg) dari ${new Set(pend.map(r=>r.kabId)).size} klaster. Hub: ${esc(kabName(S.settings.hubKabId))}.</p>
 <button class="btn p full" data-act="planRoute" ${pend.length?'':'disabled'} ${H('ru_plan')} data-tour="ru_plan">${ic('route')} Susun jadwal otomatis</button></div>
 ${tk.length?tk.map(k=>{const L=trips[k].sort((a,b)=>a.sched.order-b.sched.order),tot=L.reduce((a,r)=>a+r.kg,0);
  const pts=[hubLL,...[...new Set(L.map(r=>r.kabId))].map(kabLL),hubLL];let km=0;for(let i=1;i<pts.length;i++)km+=hav(pts[i-1],pts[i])*1.3;
  const dests=[hubTxt,...L.map(r=>r.geo?`${r.geo.lat},${r.geo.lng}`:locText(r)+', Jawa Timur'),hubTxt].map(encodeURIComponent).join('/');
  return`<h2>${tgl(L[0].sched.date)} · Rit ${L[0].sched.trip}</h2><div class="row between"><p class="sm mut" style="margin:0">${KENDARAAN[L[0].sched.veh].n} · muatan ${fmt(tot)} kg · ${km<1?'semua titik di klaster hub':`antarklaster ±${fmt(km)} km`}</p><a class="btn s sm" href="https://www.google.com/maps/dir/${dests}" target="_blank" rel="noopener" ${H('ru_map')}>${ic('map')} Peta</a></div>
  ${L.map(r=>`<div class="card mt"><div class="row"><span class="n">${r.sched.order}</span>${ib(bic(r.type),'s')}<div class="grow"><b>${esc(mem(r.memberId).name)}</b><div class="sm mut">${esc(locText(r))} · ${fmt(r.kg)} kg ${BIO[r.type].n}</div>${r.note?`<div class="sm">Catatan: ${esc(r.note)}</div>`:''}${r.sched.rit>1?`<div class="warnline">Melebihi kapasitas: perlu ${r.sched.rit} rit</div>`:''}</div></div>
  <div class="grid3" style="margin-top:10px"><a class="btn o sm" href="${mapsTo(r)}" target="_blank" rel="noopener" ${H('ru_nav')}>${ic('pin')} Navigasi</a><button class="btn o sm" data-act="skipStop" data-arg="${r.id}" ${H('ru_skip')}>Tidak ada</button><button class="btn p sm" data-act="pickup" data-arg="${r.id}" ${H('ru_pickup')}>${ic('check')} Jemput</button></div></div>`).join('')}`}).join(''):empty('map','Belum ada jadwal','Pilih kendaraan dan tanggal, lalu ketuk "Susun jadwal otomatis".')}`};

/* ================== VIEWS: HUB ================== */
VIEWS['/timbang']=()=>{
 const arr=S.requests.filter(r=>r.status==='dijemput'),direct=S.requests.filter(r=>['menunggu','dijadwalkan'].includes(r.status));
 const recent=S.requests.filter(r=>['diterima','ditolak'].includes(r.status)).sort((a,b)=>(b.weighedAt||0)-(a.weighedAt||0)).slice(0,6);
 return offBanner()+`<h1>Timbang & klasifikasi</h1><p class="mut">Tahap 4. Biomassa yang tiba ditimbang, dicek mutunya, lalu poin diberikan.</p>
 <h2>Tiba dari driver (${arr.length})</h2>${arr.map(weighCard).join('')||'<p class="sm mut">Belum ada kiriman driver.</p>'}
 <h2>Diantar sendiri oleh petani (${direct.length})</h2><p class="sm mut">Gunakan jika petani membawa langsung ke hub.</p>${direct.map(weighCard).join('')||'<p class="sm mut">Tidak ada.</p>'}
 <h2>Terakhir ditimbang</h2><div class="list">${recent.map(r=>reqItem(r,`${esc(mem(r.memberId).name)} · ${fmt(r.actualKg||0)} kg · mutu ${r.grade||'-'} · +${fmt(r.points||0)} poin`)).join('')||'<p class="sm mut">Belum ada.</p>'}</div>`};
const weighCard=r=>`<div class="card row">${ib(bic(r.type))}<div class="grow"><b>${esc(mem(r.memberId).name)}</b><div class="sm mut">${BIO[r.type].n} · ${r.pickedKg?'dimuat '+fmt(r.pickedKg):'perkiraan '+fmt(r.kg)} kg · ${esc(r.desa)}</div>${r.geoFar?`<div class="warnline">Lokasi jemput ±${fmt(r.geoFar)} m dari titik petani</div>`:''}</div><button class="btn p sm" data-act="weigh" data-arg="${r.id}" ${H('t_weigh')} data-tour="t_weigh">Timbang</button></div>`;

VIEWS['/proses']=()=>{
 const raw=rawStock(),run=S.batches.filter(b=>b.status==='berjalan'),done=S.batches.filter(b=>b.status==='selesai').sort((a,b)=>b.end-a.end);
 return offBanner()+`<h1>Pengolahan</h1><p class="mut">Tahap 5–6. Bahan diolah sesuai SOP, sensor dipantau, lalu hasil dan mutu dicatat per batch.</p>
 <h2>Bahan siap olah</h2><div class="grid3">${Object.keys(BIO).map(k=>`<div class="card c" style="padding:10px;display:flex;flex-direction:column;align-items:center;gap:4px">${ib(bic(k),'s')}<div class="sm">${BIO[k].n}</div><b>${fmt(raw[k])} kg</b></div>`).join('')}</div>
 <button class="btn p full" data-act="newBatch" ${H('pr_new')} data-tour="pr_new">${ic('plus')} Buat batch baru</button>
 <h2>Batch berjalan (${run.length})</h2>${run.map(b=>{const ls=(b.sensors||[]).slice(-1)[0];return`<div class="card"><button class="row" style="all:unset;display:flex;gap:10px;align-items:center;cursor:pointer;width:100%" data-act="go" data-arg="/batch?id=${b.id}">${ib(pic(TECH[b.tech].p))}<div class="grow"><b>${TECH[b.tech].n}</b><div class="sm mut">${b.id} · ${fmt(b.kg)} kg ${BIO[b.type].n} · mulai ${jam(b.start)}</div>${ls?`<div class="sm ${ls.warn?'warnline':'mut'}">Sensor terakhir: ${ls.temp!=null?ls.temp+' °C':''}${ls.hum!=null?' · '+ls.hum+'%':''}${ls.warn?' · '+esc(ls.warn):''}</div>`:''}</div></button>
  <div class="grid2" style="margin-top:10px"><button class="btn s sm" data-act="sensor" data-arg="${b.id}" ${H('pr_sensor')}>${ic('thermo')} Catat sensor</button><button class="btn p sm" data-act="finishBatch" data-arg="${b.id}" ${H('pr_finish')}>${ic('note')} Hasil & mutu</button></div></div>`}).join('')||'<p class="sm mut">Tidak ada.</p>'}
 <h2>Batch selesai</h2>${done.slice(0,12).map(b=>{const P=PROD[TECH[b.tech].p];return`<button class="card row" style="width:100%;text-align:left;cursor:pointer" data-act="go" data-arg="/batch?id=${b.id}">${ib(pic(TECH[b.tech].p))}<div class="grow"><b>${fmt(b.out,1)} ${P.u} ${P.n}</b><div class="sm mut">${b.id} · dari ${fmt(b.kg)} kg ${BIO[b.type].n}</div>${b.mrv?`<span class="badge st-diterima">Siap MRV karbon</span>`:''}</div><span class="badge ${b.qc==='gagal'?'st-ditolak':b.qc==='komersial'?'st-diterima':'st-dijadwalkan'}">QC ${b.qc}</span></button>`}).join('')||'<p class="sm mut">Belum ada.</p>'}`};

VIEWS['/batch']=prm=>{const b=S.batches.find(x=>x.id===prm.id);if(!b)return empty('search','Batch tidak ditemukan','')+`<button class="btn o full" data-act="back">Kembali</button>`;
 const T=TECH[b.tech],P=PROD[T.p],tok=S.tokens.find(t=>t.batchId===b.id),blk=S.ledger.filter(x=>x.ref===b.id);
 return`<button class="btn o sm" data-act="back">${ic('back')} Kembali</button>
 <div class="card" style="margin-top:12px"><div class="row">${ib(pic(T.p),'l')}<div class="grow"><h3>${T.n}</h3><div class="sm mut mono">${b.id}</div></div><span class="badge ${b.status==='berjalan'?'st-dijemput':'st-diterima'}">${b.status}</span></div></div>
 <div class="card"><table class="t"><tr><th>Bahan</th><td>${fmt(b.kg)} kg ${BIO[b.type].n}</td></tr><tr><th>Mulai</th><td>${jam(b.start)}</td></tr>
 ${b.status==='selesai'?`<tr><th>Hasil</th><td><b>${fmt(b.out,1)} ${P.u} ${P.n}</b> · QC ${b.qc} · ${jam(b.end)}</td></tr>`:''}
 ${b.mrv?`<tr><th>Karbon</th><td>±${fmt(co2Of(b),1)} kg CO₂e tersimpan${tok?` · token ${tok.id}`:' · belum diterbitkan'}</td></tr>`:''}
 <tr><th>SOP</th><td>${T.sop.length} butir dicentang</td></tr></table></div>
 <h2>Asal bahan (${(b.sources||[]).length} setoran)</h2><div class="card">${(b.sources||[]).map(x=>`<div class="row between sm" style="padding:4px 0"><a href="#/detail?id=${x.id}" data-act="go" data-arg="/detail?id=${x.id}">${esc(mem(x.memberId).name)} · ${x.id}</a><b>${fmt(x.kg)} kg</b></div>`).join('')||'<p class="sm mut">Tidak tercatat (data lama).</p>'}</div>
 <h2>Log sensor</h2><div class="card">${(b.sensors||[]).length?`<table class="t"><tr><th>Waktu</th><th>Suhu</th><th>Lembap</th><th>Catatan</th></tr>${b.sensors.map(s=>`<tr><td>${jam(s.t)}</td><td>${s.temp!=null?s.temp+' °C':'-'}</td><td>${s.hum!=null?s.hum+'%':'-'}</td><td class="${s.warn?'warnline':''}">${esc(s.warn||s.note||'')}</td></tr>`).join('')}</table>`:'<p class="sm mut">Belum ada catatan sensor.</p>'}
 ${b.status==='berjalan'?`<button class="btn s full mt" data-act="sensor" data-arg="${b.id}" ${H('pr_sensor')}>${ic('thermo')} Catat sensor</button>`:''}</div>
 ${blk.length?`<h2>Jejak ledger</h2><div class="card">${blk.map(x=>`<div class="sm"><b>${x.type}</b> · ${jam(x.t)} · ${esc(x.data)}</div><div class="mono mut">${x.hash.slice(0,32)}…</div>`).join('<div class="hr"></div>')}</div>`:''}`};

VIEWS['/distribusi']=()=>{
 const stk=stock(),pend=S.redeem.filter(r=>r.status==='siap diambil'),rec=S.dist.slice().sort((a,b)=>b.t-a.t).slice(0,10);
 const rev=S.dist.filter(d=>d.channel==='pasar').reduce((a,d)=>a+d.qty*d.price,0);
 return offBanner()+`<h1>Distribusi</h1><p class="mut">Tahap 7. Dual loop: jalur komunitas (kembali ke petani) dan jalur pasar (mitra).</p>
 <div class="card g"><div class="sm" style="opacity:.85">Omzet jalur pasar</div><div class="stat">${rp(rev)}</div><div class="sm" style="opacity:.85">${new Set(S.dist.filter(d=>d.channel==='pasar').map(d=>d.partner)).size} mitra pasar</div></div>
 <h2>Stok produk</h2>${Object.keys(PROD).map(k=>`<div class="card"><div class="row">${ib(pic(k))}<div class="grow"><b>${PROD[k].n}</b><div class="sm mut">Stok ${fmt(stk[k],1)} ${PROD[k].u}</div></div></div><div class="grid2" style="margin-top:10px"><button class="btn s sm" data-act="distKom" data-arg="${k}" ${stk[k]>0?'':'disabled'} ${H('di_kom')}>${ic('heart')} Komunitas</button><button class="btn o sm" data-act="distPasar" data-arg="${k}" ${stk[k]>0?'':'disabled'} ${H('di_pasar')}>${ic('store')} Pasar</button></div></div>`).join('')}
 <h2>Tukar poin menunggu diambil (${pend.length})</h2>${pend.map(r=>`<div class="card row"><div class="grow"><b>${esc(r.item)}</b><div class="sm mut">${esc(mem(r.memberId).name)} · ${jam(r.t)}</div></div><button class="btn p sm" data-act="handover" data-arg="${r.id}" ${H('di_handover')}>Serahkan</button></div>`).join('')||'<p class="sm mut">Tidak ada.</p>'}
 <h2>Distribusi terakhir</h2>${rec.map(d=>`<div class="card row">${ib(pic(d.product),'s')}<div class="grow"><b>${fmt(d.qty,1)} ${PROD[d.product].u} ${PROD[d.product].n}</b><div class="sm mut">${d.channel==='pasar'?'Pasar · '+esc(d.partner)+' · '+rp(d.qty*d.price):'Komunitas · '+esc(mem(d.memberId).name)+(d.note?' · '+esc(d.note):'')} · ${jam(d.t)}</div></div></div>`).join('')||'<p class="sm mut">Belum ada.</p>'}`};

VIEWS['/anggota']=()=>{const by={};S.members.forEach(m=>by[m.kabId]=(by[m.kabId]||0)+1);const m=me();
 return`<h1>Anggota</h1><p class="mut">Tahap 1: registrasi dan pemetaan anggota per klaster Jawa Timur.</p>
 <div class="card"><b>Sebaran per kabupaten/kota</b>${Object.keys(by).sort((a,b)=>by[b]-by[a]).map(k=>`<div class="row between sm" style="padding:3px 0"><span>${kabName(k)}</span><b>${by[k]}</b></div>`).join('')||'<p class="sm mut">Belum ada.</p>'}</div>
 ${m.role==='hub'?`<button class="btn p full" data-act="addMember" ${H('a_add')} data-tour="a_add">${ic('plus')} Tambah anggota</button>`:''}
 <div class="list mt">${S.members.slice().reverse().map(x=>`<div class="it">${ib(ROLES[x.role].ic)}<div class="grow"><b>${esc(x.name)}</b><div class="sm mut">${ROLES[x.role].n} · ${esc(locText(x))}${x.kel?' · '+esc(x.kel):''}${x.phone?' · '+esc(x.phone):' · tanpa HP'}</div>${x.role==='petani'?`<div class="sm b">${fmt(pointsOf(x.id))} poin</div>`:''}</div>${m.role==='hub'&&x.phone&&x.id!==m.id?`<button class="btn o sm" data-act="resetPin" data-arg="${x.id}" ${H('a_pin')}>${ic('key')}</button>`:''}</div>`).join('')}</div>`};

VIEWS['/dasbor']=()=>{
 const pet=S.members.filter(m=>m.role==='petani').length,rec=S.requests.filter(r=>r.status==='diterima').reduce((a,r)=>a+r.actualKg,0),proc=S.batches.reduce((a,b)=>a+b.kg,0);
 const prods=new Set(S.batches.filter(b=>b.status==='selesai'&&b.qc!=='gagal').map(b=>TECH[b.tech].p)).size,mitra=new Set(S.dist.filter(d=>d.channel==='pasar').map(d=>d.partner)).size;
 const omzet=S.dist.filter(d=>d.channel==='pasar').reduce((a,d)=>a+d.qty*d.price,0),co2=S.batches.filter(b=>b.mrv).reduce((a,b)=>a+co2Of(b),0);
 const K=[['Hub beroperasi',1,1,''],['Petani aktif (akun)',pet,150,''],['Biomassa terkumpul',rec/1000,200,' ton'],['Tingkat pengolahan',rec?proc/rec*100:0,60,'%'],['Produk mutu stabil',prods,3,' jenis'],['Mitra pasar',mitra,2,' mitra']];
 const byT={};S.requests.filter(r=>r.status==='diterima').forEach(r=>byT[r.type]=(byT[r.type]||0)+r.actualKg);const mx=Math.max(1,...Object.values(byT));
 const m=me();
 return offBanner()+(m.role==='pemantau'?installCard():'')+`<h1>Dasbor KPI</h1><p class="mut">Dibanding target tahun pertama proposal. Data dari HP ini (versi server: semua hub).</p>
 <div style="display:grid;gap:10px">${K.map(k=>{const pc=Math.min(100,k[2]?k[1]/k[2]*100:0);return`<div class="card" style="margin:0"><div class="row between"><b>${k[0]}</b><span class="sm mut">target ≥${fmt(k[2])}${k[3]}</span></div><div class="row between"><span class="stat">${fmt(k[1],k[3]===' ton'?2:0)}${k[3]}</span><span class="sm ${pc>=100?'b':''}" style="color:${pc>=100?'var(--g)':'var(--mut)'}">${fmt(pc)}%</span></div><div class="bar"><i style="width:${pc}%"></i></div></div>`}).join('')}
 <div class="card" style="margin:0"><b>Omzet unit usaha</b><div class="stat">${rp(omzet)}</div><div class="sm mut">Target tahun 1: Rp0,5–1 M per tahun</div></div>
 <div class="card" style="margin:0"><b>Karbon tersimpan di biochar (estimasi)</b><div class="stat">${fmt(co2,1)} kg CO₂e</div><div class="sm mut">${S.tokens.length} token terbit</div></div></div>
 <h2>Biomassa diterima per jenis</h2><div class="card">${Object.keys(byT).map(k=>`<div style="margin:6px 0"><div class="row between sm"><span class="row" style="gap:6px">${ib(bic(k),'s')} ${BIO[k].n}</span><b>${fmt(byT[k])} kg</b></div><div class="bar mt"><i style="width:${byT[k]/mx*100}%"></i></div></div>`).join('')||'<p class="sm mut">Belum ada data.</p>'}</div>
 <div class="grid3">${[['calc','Potensi','/kalkulator','k_input'],['users','Anggota','/anggota','hh_anggota'],['play','Belajar','/belajar','h_belajar']].map(x=>`<button class="tile" data-act="go" data-arg="${x[2]}" ${H(x[3])}>${ib(x[0])}<small>${x[1]}</small></button>`).join('')}</div>`};

const KALK={};
VIEWS['/kalkulator']=()=>`<h1>Kalkulator potensi</h1><p class="mut">Perkiraan keluaran per ton biomassa kering (Tabel 4 proposal).</p>
 <div class="card">${Object.keys(BIO).map(k=>`<div class="row" style="margin:6px 0">${ib(bic(k),'s')}<span class="grow">${BIO[k].n}</span><input class="i kin" style="width:110px" type="number" min="0" step="0.1" data-k="${k}" value="${KALK[k]||''}" placeholder="ton" ${H('k_input')}></div>`).join('')}</div><div id="kOut"></div>`;
VIEWS['/kalkulator'].after=()=>{document.querySelectorAll('.kin').forEach(i=>i.addEventListener('input',e=>{KALK[e.target.dataset.k]=Math.max(0,+e.target.value||0);kOut()}));kOut()};
function kOut(){const rows=[];Object.keys(BIO).forEach(k=>{const t=KALK[k]||0;if(!t)return;BIO[k].t.forEach(tc2=>{const T=TECH[tc2],P=PROD[T.p];rows.push(`<tr><td>${BIO[k].n} ${fmt(t,1)} t</td><td>${T.n}</td><td><b>${fmt(t*T.y[0],0)}–${fmt(t*T.y[1],0)}</b> ${P.u} ${P.n}</td></tr>`)})});
 $('#kOut').innerHTML=rows.length?`<div class="card"><table class="t"><tr><th>Bahan</th><th>Teknologi</th><th>Perkiraan hasil</th></tr>${rows.join('')}</table><p class="sm mut">Satu bahan masuk salah satu jalur (pilih salah satu, bukan dijumlahkan). C-Dots tahap lanjut lewat kemitraan riset.</p></div>`:'<p class="sm mut">Isi jumlah ton pada salah satu jenis.</p>'}

VIEWS['/karbon']=()=>{const ready=S.batches.filter(b=>b.mrv).sort((a,b)=>b.end-a.end),tot=ready.reduce((a,b)=>a+co2Of(b),0),bc=ready.reduce((a,b)=>a+b.out,0),issued=S.tokens.reduce((a,t)=>a+t.co2,0);
 return offBanner()+`<h1>Karbon & MRV</h1><p class="mut">Pencatatan biochar untuk measurement, reporting, verification (MRV) dan tokenisasi jejak karbon.</p>
 <div class="card g"><div class="grid2"><div><div class="sm" style="opacity:.85">Biochar siap MRV</div><div class="stat">${fmt(bc,1)} kg</div></div><div><div class="sm" style="opacity:.85">Karbon tersimpan</div><div class="stat">${fmt(tot,1)}</div><div class="sm" style="opacity:.85">kg CO₂e (estimasi)</div></div></div><div class="sm" style="opacity:.9;margin-top:6px">${S.tokens.length} token terbit · ${fmt(issued,1)} kg CO₂e dibagi ke petani</div></div>
 <h2>Batch biochar</h2>${ready.map(b=>{const tok=S.tokens.find(t=>t.batchId===b.id),ts=(b.sensors||[]).filter(s=>s.temp!=null),avg=ts.length?ts.reduce((a,s)=>a+s.temp,0)/ts.length:null;
  return`<div class="card"><div class="row">${ib('p_biochar')}<div class="grow"><b>${fmt(b.out,1)} kg biochar · ±${fmt(co2Of(b),1)} kg CO₂e</b><div class="sm mut">${b.id} · ${(b.sources||[]).length} setoran asal · ${ts.length?`suhu kiln rata-rata ${fmt(avg)} °C`:'belum ada log suhu kiln'}</div></div></div>
  ${tok?`<div class="sm mt"><span class="badge st-diterima">Token ${tok.id}</span> dibagi ke ${tok.alloc.length} petani</div>`:`<button class="btn p sm full mt" data-act="issueToken" data-arg="${b.id}" ${H('kb_issue')} data-tour="kb_issue">${ic('shield')} Verifikasi & terbitkan token</button>`}</div>`}).join('')||empty('p_biochar','Belum ada biochar siap MRV','Biochar yang lulus QC di menu Proses akan muncul di sini.')}
 <h2>Asumsi perhitungan</h2><div class="card sm"><p>CO₂e = berat biochar × kadar karbon (${fmt(S.settings.karbonC*100)}%) × 44/12 × faktor permanen (${fmt(S.settings.permanen*100)}%).</p><p class="mut">Angka asumsi prototipe dan bisa diubah di Akun → Pengaturan. Klaim resmi memerlukan uji lab kadar karbon dan verifikasi lembaga/standar karbon.</p></div>`};

VIEWS['/ledger']=()=>{const L=S.ledger.slice().reverse().slice(0,80);
 return`<h1>Ledger transaksi</h1><p class="mut">Setiap blok menyimpan hash blok sebelumnya. Mengubah satu catatan memutus rantai, sehingga data siap untuk MRV dan klaim karbon.</p>
 <div class="card blue row between"><div><b>${S.ledger.length} blok</b><div class="sm mut" id="vRes">Belum diperiksa</div></div><button class="btn p sm" data-act="verify" ${H('l_verify')} data-tour="l_verify">${ic('search')} Periksa</button></div>
 ${L.map(b=>`<div class="card"><div class="row between"><b>#${b.i} ${b.type}</b><span class="sm mut">${jam(b.t)}</span></div><div class="sm">${esc(b.data)}</div><div class="mono mut">ref ${esc(b.ref)}<br>hash ${b.hash.slice(0,24)}…<br>prev ${b.prev.slice(0,24)}…</div></div>`).join('')||empty('chain','Ledger kosong','')}`};

VIEWS['/lacak']=prm=>`<h1>Lacak dari hulu ke hilir</h1><p class="mut">Masukkan kode setoran (STR-), batch (BCH-), distribusi (DST-), tukar (TKR-), atau token (KRB-).</p>
 <div class="row"><input class="i" id="trIn" placeholder="contoh: STR-AB12C" value="${esc(prm.q||'')}" style="text-transform:uppercase"><button class="btn p" data-act="trace" ${H('hh_lacak')}>${ic('search')}</button></div>
 <div id="trOut" class="mt">${prm.q?traceHtml(prm.q):''}</div>`;
function traceHtml(q){q=String(q||'').trim().toUpperCase();if(!q)return'';
 const step=(k,t,s,link)=>`<div class="card row">${ib(k,'s')}<div class="grow"><b>${t}</b><div class="sm mut">${s}</div></div>${link?`<button class="btn s sm" data-act="go" data-arg="${link}">Buka</button>`:''}</div>`;
 const r=S.requests.find(x=>x.id===q);
 if(r){const bs=S.batches.filter(b=>(b.sources||[]).some(x=>x.id===r.id));let h=step(bic(r.type),`Setoran ${r.id}`,`${esc(mem(r.memberId).name)} · ${esc(locText(r))} · ${STAT[r.status]}`,'/detail?id='+r.id);
  if(r.pickedKg)h+=step('truck','Dijemput',`${fmt(r.pickedKg)} kg oleh ${esc(mem(r.driverId).name)} · ${jam(r.pickedAt)}${r.pickedGeo?' · GPS tercatat':''}`);
  if(r.actualKg)h+=step('scale','Ditimbang',`${fmt(r.actualKg)} kg · mutu ${r.grade} · +${r.points} poin`);
  bs.forEach(b=>{h+=step(pic(TECH[b.tech].p),`Batch ${b.id}`,`${TECH[b.tech].n} · ${fmt(b.sources.find(x=>x.id===r.id).kg)} kg dari setoran ini${b.status==='selesai'?` → ${fmt(b.out,1)} ${PROD[TECH[b.tech].p].u}, QC ${b.qc}`:''}`,'/batch?id='+b.id);const t=S.tokens.find(x=>x.batchId===b.id);if(t){const a=t.alloc.find(x=>x.memberId===r.memberId);h+=step('carbon',`Token ${t.id}`,`Bagian petani ±${fmt(a?a.co2:0,1)} kg CO₂e`)}});
  return h}
 const b=S.batches.find(x=>x.id===q);
 if(b)return step(pic(TECH[b.tech].p),`Batch ${b.id}`,`${TECH[b.tech].n} · ${fmt(b.kg)} kg · ${b.status}`,'/batch?id='+b.id)+(b.sources||[]).map(x=>step('r_petani',esc(mem(x.memberId).name),`${x.id} · ${fmt(x.kg)} kg`,'/detail?id='+x.id)).join('');
 const d=S.dist.find(x=>x.id===q);if(d)return step(pic(d.product),`Distribusi ${d.id}`,`${fmt(d.qty,1)} ${PROD[d.product].u} ${PROD[d.product].n} · ${d.channel==='pasar'?'pasar · '+esc(d.partner):'komunitas · '+esc(mem(d.memberId).name)} · ${jam(d.t)}`);
 const rd=S.redeem.find(x=>x.id===q);if(rd)return step('gift',`Tukar poin ${rd.id}`,`${esc(rd.item)} · ${esc(mem(rd.memberId).name)} · ${rd.status}`);
 const t=S.tokens.find(x=>x.id===q);if(t)return step('carbon',`Token ${t.id}`,`${fmt(t.co2,1)} kg CO₂e dari ${t.batchId}`,'/batch?id='+t.batchId)+t.alloc.map(a=>step('r_petani',esc(mem(a.memberId).name),`±${fmt(a.co2,1)} kg CO₂e`)).join('');
 return empty('search','Kode tidak ditemukan','Periksa kembali kode.')}

/* ================== VIEWS: UMUM ================== */
VIEWS['/sinkron']=()=>{const u=unsynced(),on=online();
 return`<h1>Sinkronisasi & data</h1>
 <div class="card ${on?'':'warn'}"><div class="row">${ib(on?'wifi':'wifioff')}<div class="grow"><b>${on?'Ada sinyal':'Tanpa sinyal'}</b><div class="sm mut">${u} data menunggu dikirim · terakhir sinkron ${S.lastSync?jam(S.lastSync):'belum pernah'}</div></div></div>
 <button class="btn p full mt" data-act="syncNow" ${H('sy_now')} data-tour="sy_now">${ic('sync')} Sinkronkan sekarang</button>
 <label class="chk mt" ${H('sy_offline')}><input type="checkbox" data-act="toggleOffline" ${S.settings.forceOffline?'checked':''} ${H('sy_offline')}><span><b>Simulasi tanpa sinyal</b><br><span class="sm mut">Coba cara kerja offline.</span></span></label></div>
 <p class="sm mut">Offline-first: data disimpan dulu di HP lalu dikirim otomatis saat ada sinyal. Pada prototipe ini server koperasi disimulasikan.</p>
 <h2>Titip data antar-HP (P2P / DTN)</h2><div class="card"><p class="sm">Jika sinyal sangat terbatas, buat paket lalu kirim ke HP driver/kader (Bluetooth/aplikasi lain). HP itu meneruskan saat menemukan sinyal.</p>
 <button class="btn s full" data-act="p2pExport" ${H('sy_export')}>${ic('upload')} Buat paket data</button>
 <textarea class="i mono" id="p2pOut" rows="3" readonly style="margin-top:8px;display:none"></textarea>
 <button class="btn o full" id="p2pCopy" style="margin-top:8px;display:none" data-act="p2pCopy" ${H('sy_copy')}>${ic('copy')} Salin paket</button>
 <div class="hr"></div><label class="f" style="margin-top:0">Tempel paket dari HP lain</label><textarea class="i mono" id="p2pIn" rows="3" placeholder="EGO2:..."></textarea>
 <button class="btn p full mt" data-act="p2pImport" ${H('sy_import')}>${ic('install')} Terima paket</button></div>
 <h2>Cadangan (backup)</h2><div class="card"><p class="sm">Mitigasi risiko kehilangan data: simpan cadangan berkala.</p><div class="grid2"><button class="btn s" data-act="backup" ${H('sy_backup')}>${ic('install')} Cadangkan</button><label class="btn o" ${H('sy_restore')}>${ic('upload')} Pulihkan<input type="file" id="restoreIn" accept="application/json,.json" style="display:none"></label></div></div>`};
VIEWS['/sinkron'].after=()=>{const i=$('#restoreIn');if(i)i.addEventListener('change',A.restore)};

VIEWS['/belajar']=()=>{const m=me(),L=MODULES.filter(x=>x.for.includes(m.role)).sort((a,b)=>a.lv-b.lv),done=L.filter(x=>S.learn[m.id+':'+x.id]).length;
 return`<h1>Belajar</h1><p class="mut">Pelatihan bertingkat dan microlearning. Kader pemuda desa (digital champion) bisa memandu.</p>
 <div class="card g"><div class="sm" style="opacity:.85">Kemajuan</div><div class="stat">${done}/${L.length} modul</div><div class="bar" style="background:rgba(255,255,255,.25)"><i style="width:${L.length?done/L.length*100:0}%;background:#b9f0c9"></i></div></div>
 ${L.map(x=>{const ok=S.learn[m.id+':'+x.id];return`<div class="card"><div class="row">${ib(ok?'check':'book')}<div class="grow"><div class="sm mut">Tingkat ${x.lv}</div><b>${x.t}</b></div></div><ul class="steps sm">${x.pts.map(p=>`<li>${p}</li>`).join('')}</ul>${ok?'<span class="badge st-diterima">Selesai</span>':`<button class="btn s sm" data-act="learnDone" data-arg="${x.id}">${ic('check')} Tandai selesai</button>`}</div>`}).join('')}`};

VIEWS['/akun']=()=>{const m=me(),st=S.settings,mgr=m.role==='hub'||m.role==='pemantau';
 const it=(k,t,s,act,arg,help,danger)=>`<button class="it" data-act="${act}" ${arg?`data-arg="${arg}"`:''} ${H(help)}>${ib(k,'s')}<div class="grow"><b ${danger?'style="color:var(--bad)"':''}>${t}</b>${s?`<div class="sm mut">${s}</div>`:''}</div></button>`;
 return`<h1>Akun</h1><div class="card row">${ib(ROLES[m.role].ic,'l')}<div class="grow"><b>${esc(m.name)}</b><div class="sm mut">${ROLES[m.role].n} · ${esc(m.phone||'')}</div><div class="sm mut">${esc(locText(m))}${m.kel?' · '+esc(m.kel):''}</div><div class="sm mut mono">ID ${m.id}</div></div></div>
 <div class="list">${it('user','Ubah profil','Nama, alamat, kelompok tani (opsional)','editProfile','','ak_profile')}${it('key','Ganti PIN','','changePin','','ak_pin')}${standalone()?'':it('install','Pasang aplikasi ini','Ke layar utama HP','install','','h_install')}${it('grid','Aplikasi enviro.go lain','Petani · Driver · Hub','openApps','','ak_apps')}</div>
 ${mgr?`<h2>Pengaturan</h2><div class="card" ${H('ak_set')}>
 <label class="f" style="margin-top:0">Poin per 100 kg (mutu B)</label><input class="i" id="stPoin" type="number" min="1" max="1000" value="${st.poinPer100}">
 <label class="f">Tarif jasa driver (Rp/kg)</label><input class="i" id="stTarif" type="number" min="0" max="100000" value="${st.tarifDriver}">
 <label class="f">Lokasi hub</label><select class="i" id="stHub">${kabOpts(st.hubKabId)}</select>
 <div class="grid2"><div><label class="f">Kadar karbon biochar (%)</label><input class="i" id="stC" type="number" min="10" max="95" value="${Math.round(st.karbonC*100)}"></div><div><label class="f">Faktor permanen (%)</label><input class="i" id="stPerm" type="number" min="10" max="100" value="${Math.round(st.permanen*100)}"></div></div>
 <button class="btn p full mt" data-act="saveSettings">Simpan pengaturan</button></div>`:''}
 <h2>Bantuan & data</h2><div class="list">
 ${it('book','Panduan lengkap','Alur dan fungsi setiap tombol','go','/panduan','ak_panduan')}
 ${it('play','Belajar','Modul pelatihan bertingkat','go','/belajar','h_belajar')}
 ${it('route','Ulangi tur pengenalan','','tourAgain','','ak_tour')}
 ${it('help','Mode panduan: '+(st.helpMode?'AKTIF':'mati'),'','helpToggle','','ak_help')}
 ${it('sync','Sinkronisasi, P2P & cadangan',unsynced()+' data menunggu','go','/sinkron','ak_sync')}
 ${it('test','Muat data contoh','Akun & data simulasi','loadDemo','','ak_demo')}
 ${mgr?it('reset','Reset data ke 0','Akun tetap, transaksi dikosongkan','clearData','','ak_clear'):''}
 ${it('trash','Hapus semua data di HP','','resetAll','','ak_reset',true)}
 ${it('logout','Keluar','','logout','','ak_logout')}</div>
 <p class="sm mut c" style="margin-top:16px">enviro.go ${APPS[APP].n} · prototipe ekosistem pertanian sirkular Jawa Timur · data tersimpan di perangkat ini</p>`};

VIEWS['/panduan']=()=>{const m=me(),g=['umum',m&&m.role==='petani'?'petani':m&&m.role==='driver'?'driver':'hub','data'];
 return`<button class="btn o sm" data-act="back">${ic('back')} Kembali</button><h1 style="margin-top:12px">Panduan</h1>
 <div class="card g"><b>Cara tercepat memahami tombol</b><p class="sm">Ketuk <b>?</b> di pojok kanan atas. Semua tombol bergaris kuning; ketuk salah satunya untuk membaca fungsinya tanpa menjalankannya. Ketuk ? lagi untuk kembali normal.</p></div>
 <h2>Tiga aplikasi enviro.go</h2><div class="card sm"><p><b>Petani</b>: setor, status jemput, poin, SMS/USSD.</p><p><b>Driver</b>: jadwal & rute, navigasi, konfirmasi jemput dengan GPS.</p><p><b>Hub</b>: timbang, olah, distribusi, anggota; akun Pemantau untuk KPI, karbon, ledger, lacak.</p></div>
 <h2>Alur 7 tahap</h2><div class="card"><ol class="steps sm">
 <li><b>Registrasi & pemetaan anggota</b> (Daftar, Anggota)</li><li><b>Input biomassa & permintaan</b> (Petani: Setor, SMS/USSD)</li><li><b>Penjadwalan penjemputan</b> (Driver: Rute)</li>
 <li><b>Penimbangan & klasifikasi</b>, poin masuk (Hub: Timbang)</li><li><b>Pengolahan sesuai SOP</b> + sensor (Hub: Proses)</li><li><b>Pencatatan output, batch, mutu</b> (Hub: Proses)</li><li><b>Distribusi</b> komunitas & pasar (Hub: Distribusi)</li></ol>
 <p class="sm mut">Setiap tahap tercatat di Ledger dan bisa dilacak dari setoran hingga token karbon.</p></div>
 <h2>Jalur olahan</h2><div class="card"><table class="t"><tr><th>Biomassa</th><th>Jalur</th></tr>${Object.keys(BIO).map(k=>`<tr><td>${BIO[k].n}</td><td>${BIO[k].t.map(t=>`${TECH[t].n} (${TECH[t].y[0]}–${TECH[t].y[1]} ${PROD[TECH[t].p].u}/ton)`).join('<br>')}</td></tr>`).join('')}</table></div>
 <h2>Fungsi setiap tombol</h2>${g.map(x=>{const [t,ks]=HELP_GROUPS[x];return`<div class="card"><h3>${t}</h3>${ks.map(k=>`<p class="sm"><b>${esc(HELP[k][0])}</b>: ${esc(HELP[k][1])}</p>`).join('')}</div>`}).join('')}`};

/* ================== ACTIONS ================== */
const A={};
A.go=el=>go(el.dataset.arg);
A.nav=el=>navGo(el.dataset.arg);
A.back=()=>{if(STACK.length>1){STACK.pop();const p=STACK[STACK.length-1];ROUTE=split(p);try{history.replaceState(null,'','#'+p)}catch(e){}render()}else go(me()?'/home':'/welcome',true)};
A.helpToggle=()=>{S.settings.helpMode=!S.settings.helpMode;save();render();toast(S.settings.helpMode?'Mode Panduan aktif':'Mode Panduan mati')};
A.helpClose=()=>$('#helpWrap').classList.remove('on');
A.sheetNo=closeSheet;
A.sheetYes=()=>{const cb=confirmCb;confirmCb=null;closeSheet();if(cb)cb()};
A.tourNext=()=>{TT.i++;if(TT.i>=TT.els.length)tourEnd();else tourShow()};
A.tourSkip=tourEnd;
A.tourOff=()=>{S.settings.autoTour=false;tourEnd();toast('Tur otomatis dimatikan. Bisa dinyalakan lagi di Akun.')};
A.tourAgain=()=>{S.tour={};S.settings.autoTour=true;save();toast('Tur akan muncul lagi di setiap layar.');startTour(true)};
A.install=async()=>{if(installEvt){installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;render();return}
 const https=location.protocol==='https:'||location.hostname==='localhost';
 openSheet(`<h3>Pasang enviro.go ${APPS[APP].n}</h3>${https?`<p class="sm"><b>Android (Chrome):</b> ketuk menu ⋮ di kanan atas → <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</p><p class="sm"><b>iPhone (Safari):</b> ketuk tombol Bagikan → <b>Tambahkan ke Layar Utama</b>.</p>`:`<p class="sm">Aplikasi sedang dibuka sebagai berkas, bukan lewat tautan. Buka tautan GitHub Pages enviro.go di Chrome, lalu pasang dari sana.</p>`}<button class="btn p full mt" data-act="sheetNo">Mengerti</button>`)};
A.hideInstall=()=>{S.hideInstall[APP]=1;save();render()};
A.openApps=()=>{try{location.href='../index.html'}catch(e){}};

/* --- akses --- */
let LOCK={n:0,until:0};
A.login=()=>{if(now()<LOCK.until){toast(`Terlalu banyak percobaan. Tunggu ${Math.ceil((LOCK.until-now())/1000)} detik.`);return}
 const ph=normPhone($('#lPhone').value),pin=$('#lPin').value.trim();
 if(ph.length<10){toast('Isi nomor HP yang benar.');return}if(!/^\d{4,6}$/.test(pin)){toast('PIN 4–6 angka.');return}
 const m=S.members.find(x=>x.phone===ph);
 if(!m){toast('Nomor belum terdaftar. Ketuk "Daftar".');return}
 if(!APPS[APP].roles.includes(m.role)){const other=Object.keys(APPS).find(a=>APPS[a].roles.includes(m.role));toast(`Akun ini terdaftar sebagai ${ROLES[m.role].n}. Buka aplikasi enviro.go ${APPS[other].n}.`);return}
 if(!m.pinH||sha256(m.salt+':'+pin)!==m.pinH){LOCK.n++;if(LOCK.n>=5){LOCK={n:0,until:now()+30000}}toast('PIN salah.');return}
 LOCK={n:0,until:0};S.session[APP]=m.id;save();STACK=['/home'];go('/home',true);toast('Selamat datang, '+m.name+'.')};
A.forgot=()=>openSheet(`<h3>Lupa PIN</h3><p class="sm">Demi keamanan, PIN hanya bisa diatur ulang oleh <b>Operator Hub</b> atau kader desa di menu Anggota. Datang ke hub atau hubungi kader dengan membawa nomor HP Anda.</p><button class="btn p full mt" data-act="sheetNo">Mengerti</button>`);
A.regRole=el=>{REG.role=el.dataset.arg;document.querySelectorAll('[data-act="regRole"]').forEach(b=>b.classList.toggle('sel',b.dataset.arg===REG.role))};
function mkMember(o){const salt=Math.random().toString(36).slice(2,10);return Object.assign({id:uid('AGT'),created:now(),sync:false,salt,pinH:o.pin?sha256(salt+':'+o.pin):''},o,{pin:undefined})}
A.register=()=>{
 const name=$('#rName').value.trim(),ph=normPhone($('#rPhone').value),pin=$('#rPin').value.trim(),pin2=$('#rPin2').value.trim();
 if(!name){toast('Isi nama panggilan.');return}if(ph.length<10||ph.length>14){toast('Nomor HP tidak valid.');return}
 if(S.members.some(x=>x.phone===ph)){toast('Nomor ini sudah terdaftar. Silakan Masuk.');return}
 if(!/^\d{4,6}$/.test(pin)){toast('PIN harus 4–6 angka.');return}if(pin!==pin2){toast('PIN tidak sama.');return}
 const w=readWil('r');if(!w)return;
 const role=APP==='hub'?REG.role:APP;
 const m=mkMember(Object.assign({name,phone:ph,pin,role},w));delete m.pin;
 S.members.push(m);S.session[APP]=m.id;if(role==='hub'&&!S.members.some(x=>x.role==='hub'&&x.id!==m.id))S.settings.hubKabId=w.kabId;
 addBlock('REGISTRASI',m.id,`${m.name} (${ROLES[role].n}) ${locText(m)}`);save();STACK=['/home'];go('/home',true);toast('Pendaftaran berhasil. Selamat datang!')};
A.demoLogin=()=>{let m=S.members.find(x=>x.phone===DEMO_PHONE[APP]);if(!m){seedDemo();m=S.members.find(x=>x.phone===DEMO_PHONE[APP])}
 S.session[APP]=m.id;save();STACK=['/home'];go('/home',true);toast(`Masuk sebagai ${m.name} (PIN demo ${DEMO_PIN}).`)};
A.logout=()=>ask('Keluar dari akun?','Data tetap tersimpan di HP ini.','Keluar',()=>{delete S.session[APP];save();STACK=['/welcome'];go('/welcome',true)});
A.editProfile=()=>{const m=me();openSheet(`<h3>Ubah profil</h3><label class="f">Nama</label><input class="i" id="pName" maxlength="40" value="${esc(m.name)}">
 ${m.role==='petani'?`<label class="f">Kelompok tani / koperasi (opsional)</label><input class="i" id="pKel" maxlength="50" value="${esc(m.kel||'')}">`:''}
 ${wilFields('p',m)}<div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo">Batal</button><button class="btn p" data-act="profileSave">Simpan</button></div>`);wireWil('p',m)};
A.profileSave=()=>{const m=me(),n=$('#pName').value.trim();if(!n){toast('Isi nama.');return}const w=readWil('p');if(!w)return;
 Object.assign(m,w,{name:n,sync:false});const k=$('#pKel');if(k)m.kel=k.value.trim();addBlock('PROFIL',m.id,`Profil diperbarui: ${locText(m)}`);save();closeSheet();render();toast('Profil disimpan.')};
A.changePin=()=>openSheet(`<h3>Ganti PIN</h3><label class="f">PIN lama</label><input class="i" id="cOld" type="password" inputmode="numeric" maxlength="6"><label class="f">PIN baru</label><input class="i" id="cNew" type="password" inputmode="numeric" maxlength="6"><div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo">Batal</button><button class="btn p" data-act="pinSave">Simpan</button></div>`);
A.pinSave=()=>{const m=me(),o=$('#cOld').value.trim(),n=$('#cNew').value.trim();if(sha256(m.salt+':'+o)!==m.pinH){toast('PIN lama salah.');return}if(!/^\d{4,6}$/.test(n)){toast('PIN baru 4–6 angka.');return}m.pinH=sha256(m.salt+':'+n);m.sync=false;save();closeSheet();toast('PIN diganti.')};
A.resetPin=el=>{const x=mem(el.dataset.arg);openSheet(`<h3>Atur ulang PIN</h3><p class="sm mut">${esc(x.name)} · ${esc(x.phone)}</p><label class="f">PIN baru</label><input class="i" id="rpPin" type="password" inputmode="numeric" maxlength="6" placeholder="4–6 angka"><div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo">Batal</button><button class="btn p" data-act="resetPinSave" data-arg="${x.id}">Simpan</button></div>`)};
A.resetPinSave=el=>{const x=S.members.find(m=>m.id===el.dataset.arg),p=$('#rpPin').value.trim();if(!/^\d{4,6}$/.test(p)){toast('PIN 4–6 angka.');return}x.pinH=sha256(x.salt+':'+p);x.sync=false;addBlock('RESET_PIN',x.id,`PIN ${x.name} diatur ulang oleh ${me().name}`);save();closeSheet();toast('PIN diatur ulang. Sampaikan ke anggota secara langsung.')};

/* --- petani --- */
A.pickType=el=>{F.type=el.dataset.arg;document.querySelectorAll('[data-act="pickType"]').forEach(b=>b.classList.toggle('sel',b.dataset.arg===F.type));updSetor()};
A.setKg=el=>{F.kg=+el.dataset.arg;updSetor()};
A.addKg=el=>{const step=F.unit==='karung'?KARUNG:10;F.kg=Math.max(0,Math.min(20000,F.kg+step*(+el.dataset.arg)));updSetor()};
A.setUnit=el=>{F.unit=el.dataset.arg;if(F.unit==='karung')F.kg=Math.max(KARUNG,Math.round(F.kg/KARUNG)*KARUNG);document.querySelectorAll('[data-act="setUnit"]').forEach(b=>b.classList.toggle('sel',b.dataset.arg===F.unit));updSetor()};
A.locEdit=()=>{F.locEdit=true;render()};
A.setorGeo=async()=>{toast('Mengambil lokasi GPS…');const g=await getGeo();if(!g){toast('Lokasi tidak didapat. Izinkan akses lokasi atau lewati (opsional).');return}F.geo=g;const t=$('#geoTxt');if(t)t.textContent=`Titik GPS tersimpan (±${g.acc} m)`;toast(`Titik GPS tersimpan (±${g.acc} m).`)};
A.submitSetor=()=>{
 if(!F.type){toast('Pilih jenis biomassa dulu.');return}if(!(F.kg>0)){toast('Isi perkiraan jumlah (kg).');return}if(F.kg>20000){toast('Maksimal 20.000 kg per setoran.');return}
 const date=$('#sDate').value;if(!date){toast('Pilih tanggal siap jemput.');return}
 const m=me();let loc={kabId:m.kabId,kecId:m.kecId,kec:m.kec,desaId:m.desaId,desa:m.desa};if(F.locEdit){const w=readWil('s');if(!w)return;loc=w}
 const r=Object.assign({id:uid('STR'),memberId:m.id,type:F.type,kg:F.kg},loc,{geo:F.geo||null,date,note:$('#sNote').value.trim(),status:'menunggu',hist:[{s:'menunggu',t:now()}],created:now(),channel:'aplikasi',sync:false});
 S.requests.push(r);addBlock('SETORAN',r.id,`${BIO[r.type].n} ${r.kg} kg dari ${locText(r)}`);
 F={type:null,kg:0,unit:'kg',loc:null,locEdit:false,geo:null};save();
 toast(online()?'Setoran tersimpan dan terkirim.':'Tersimpan di HP. Dikirim saat ada sinyal.');if(online())autoSync(true);
 go('/detail?id='+r.id,true)};
A.repeatLast=()=>{const m=me(),l=S.requests.filter(r=>r.memberId===m.id).sort((a,b)=>b.created-a.created)[0];if(!l){toast('Belum ada setoran sebelumnya.');return}
 const diff=l.kabId!==m.kabId||l.desa!==m.desa;F={type:l.type,kg:l.kg,unit:'kg',loc:diff?{kabId:l.kabId,kecId:l.kecId,kec:l.kec,desaId:l.desaId,desa:l.desa}:null,locEdit:diff,geo:l.geo||null,note:l.note};go('/setor');toast('Formulir diisi dari setoran terakhir. Periksa lalu ajukan.')};
A.voice=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('Input suara tidak didukung di perangkat ini. Gunakan simbol dan tombol jumlah.');return}
 try{const rec=new SR();rec.lang='id-ID';rec.onresult=e=>applyVoice(e.results[0][0].transcript.toLowerCase());rec.onerror=()=>toast('Suara tidak terdengar jelas. Coba lagi atau gunakan simbol.');rec.start();toast('Silakan bicara, misal "jerami lima ratus"')}catch(e){toast('Input suara tidak tersedia.')}};
function wordsToNum(t){const Wd={nol:0,satu:1,se:1,dua:2,tiga:3,empat:4,lima:5,enam:6,tujuh:7,delapan:8,sembilan:9,sepuluh:10,sebelas:11};let tot=0,cur=0;
 t.split(/\s+/).forEach(w=>{if(/^\d+$/.test(w)){cur+=+w;return}if(Wd[w]!=null){cur+=Wd[w];return}
  if(w==='seratus')cur+=100;else if(w==='seribu')tot+=1000;else if(w==='ratus')cur=(cur||1)*100;else if(w==='puluh')cur=(cur||1)*10;else if(w==='belas')cur+=10;else if(w==='ribu'){tot+=(cur||1)*1000;cur=0}});return tot+cur}
function applyVoice(t){const map={jerami:'jerami',sekam:'sekam',tongkol:'tongkol',jagung:'tongkol',bagas:'bagasse',ampas:'bagasse',tebu:'bagasse',kopi:'kopi',kakao:'kakao',coklat:'kakao',cokelat:'kakao',campur:'campuran'};
 let ty=null;Object.keys(map).forEach(k=>{if(!ty&&t.includes(k))ty=map[k]});const n=wordsToNum(t.replace(/[^a-z0-9 ]/g,' '));
 if(ty)F.type=ty;if(n>0)F.kg=Math.min(20000,n);render();toast(`Terdengar: "${t}"`)}
A.cancelReq=el=>{const id=el.dataset.arg;ask('Batalkan setoran?','Permintaan penjemputan ini akan dibatalkan.','Ya, batalkan',()=>{const r=S.requests.find(x=>x.id===id);setStatus(r,'dibatalkan');addBlock('BATAL',r.id,'Setoran dibatalkan pemilik');save();render();toast('Setoran dibatalkan.')},true)};
A.redeem=el=>{const c=KATALOG[el.dataset.arg],m=me();
 ask('Tukar poin?',`${esc(c.n)} seharga <b>${c.poin} poin</b>. Produk disiapkan dan diambil di hub.`,'Tukar',()=>{
  if(pointsOf(m.id)<c.poin){toast('Poin tidak cukup.');return}if(c.p&&stock()[c.p]<c.q){toast('Stok hub tidak cukup.');return}
  const r={id:uid('TKR'),memberId:m.id,item:c.n,poin:c.poin,t:now(),status:'siap diambil',sync:false};S.redeem.push(r);
  if(c.p)S.dist.push({id:uid('DST'),product:c.p,qty:c.q,channel:'komunitas',memberId:m.id,note:'tukar poin '+r.id,t:now(),sync:false});
  addBlock('TUKAR_POIN',r.id,`${m.name}: ${c.n} (-${c.poin} poin)`);notify(m.id,`${c.n} siap diambil di hub (kode ${r.id}).`,r.id);save();render();toast('Berhasil! Ambil produk di hub.')})};
A.learnDone=el=>{S.learn[me().id+':'+el.dataset.arg]=1;save();render();toast('Modul ditandai selesai.')};

/* --- driver --- */
A.planRoute=()=>{
 RT.veh=$('#rVeh').value;RT.date=$('#rDate').value||isoDay(1);
 const cap=KENDARAAN[RT.veh].c,pend=S.requests.filter(r=>r.status==='menunggu'),m=me();if(!pend.length){toast('Tidak ada permintaan menunggu.');return}
 const cl={};pend.forEach(r=>(cl[r.kabId]=cl[r.kabId]||[]).push(r));
 let pos=kabLL(S.settings.hubKabId),rest=Object.keys(cl),order=[];
 while(rest.length){rest.sort((a,b)=>hav(pos,kabLL(a))-hav(pos,kabLL(b)));const k=rest.shift();order.push(k);pos=kabLL(k)}
 const existing=S.requests.filter(r=>r.sched&&r.sched.date===RT.date).map(r=>r.sched.trip);
 let trip=(existing.length?Math.max(...existing):0)+1,load=0,ord=0;
 order.forEach(k=>cl[k].sort((a,b)=>String(a.kec).localeCompare(String(b.kec))||String(a.desa).localeCompare(String(b.desa))||a.date.localeCompare(b.date)).forEach(r=>{
  if(load>0&&load+r.kg>cap){trip++;load=0;ord=0}
  ord++;load+=r.kg;r.sched={date:RT.date,trip,order:ord,veh:RT.veh,rit:Math.ceil(r.kg/cap)};r.driverId=m.id;setStatus(r,'dijadwalkan');
  notify(r.memberId,`Setoran ${BIO[r.type].n} dijadwalkan dijemput ${tgl(RT.date)} (rit ${trip}, urutan ${ord}) oleh ${m.name}.`,r.id);
  if(load>=cap){trip++;load=0;ord=0}}));
 addBlock('JADWAL','RUTE-'+RT.date,`${pend.length} titik, ${order.map(kabName).join(' → ')}, ${KENDARAAN[RT.veh].n}`);
 save();render();toast(`${pend.length} titik dijadwalkan: ${order.map(k=>KABM[k]?KABM[k].n:k).join(' → ')}`)};
A.pickup=el=>{const r=S.requests.find(x=>x.id===el.dataset.arg);
 openSheet(`<h3>Konfirmasi jemput</h3><p class="sm mut">${esc(mem(r.memberId).name)} · ${BIO[r.type].n} · ${esc(locText(r))}</p><label class="f">Perkiraan berat dimuat (kg)</label><input class="i" id="pkKg" type="number" min="1" value="${r.kg}">
 <label class="chk mt"><input type="checkbox" id="pkGeo" checked><span><b>Rekam lokasi GPS saat jemput</b><br><span class="sm mut">Bukti titik jemput untuk pelacakan.</span></span></label>
 <div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo" ${H('sh_close')}>Batal</button><button class="btn p" data-act="pickupSave" data-arg="${r.id}" ${H('ru_pickup')}>Simpan</button></div>`)};
A.pickupSave=async el=>{const id=el.dataset.arg,kg=Math.round(+$('#pkKg').value||0),wantGeo=$('#pkGeo').checked;if(kg<=0){toast('Isi berat yang dimuat.');return}
 el.disabled=true;let g=null;if(wantGeo){toast('Mengambil lokasi GPS…');g=await getGeo()}
 const r=S.requests.find(x=>x.id===id),m=me();if(!r){closeSheet();return}
 r.pickedKg=kg;r.pickedAt=now();r.driverId=m.id;r.pickedGeo=g;delete r.geoFar;if(g&&r.geo){const d=Math.round(hav([g.lat,g.lng],[r.geo.lat,r.geo.lng])*1000);if(d>500)r.geoFar=d}
 setStatus(r,'dijemput',g?{geo:g}:null);addBlock('JEMPUT',r.id,`${kg} kg dimuat oleh ${m.name}${g?` @${g.lat},${g.lng}`:''}`);notify(r.memberId,`${BIO[r.type].n} ${fmt(kg)} kg sudah dijemput ${m.name}. Menuju hub untuk ditimbang.`,r.id);
 save();closeSheet();render();toast(g?'Tercatat dijemput dengan GPS. Antar ke hub.':'Tercatat dijemput (tanpa GPS). Antar ke hub.')};
A.skipStop=el=>{const id=el.dataset.arg;ask('Kembalikan ke antrean?','Titik ini akan dijadwalkan ulang pada penyusunan berikutnya.','Ya',()=>{const r=S.requests.find(x=>x.id===id);delete r.sched;setStatus(r,'menunggu');notify(r.memberId,'Driver tidak menemukan biomassa di lokasi. Setoran dijadwalkan ulang.',r.id);save();render();toast('Dikembalikan ke antrean.')})};

/* --- hub --- */
A.weigh=el=>{const r=S.requests.find(x=>x.id===el.dataset.arg);
 openSheet(`<h3>Timbang & klasifikasi</h3><p class="sm mut">${esc(mem(r.memberId).name)} · <span class="mono">${r.id}</span></p>
 <label class="f">Berat aktual (kg)</label><input class="i" id="wKg" type="number" min="1" value="${r.pickedKg||r.kg}" ${H('t_kg')}>
 <label class="f">Jenis terverifikasi</label><select class="i" id="wType" ${H('t_type')}>${bioOpts(r.type)}</select>
 <div class="grid2"><div><label class="f">Kadar air (%)</label><input class="i" id="wMoist" type="number" min="0" max="90" value="25" ${H('t_moist')}></div>
 <div><label class="f">Kebersihan</label><select class="i" id="wClean" ${H('t_clean')}><option value="bersih">Bersih</option><option value="sedikit" selected>Sedikit campuran</option><option value="banyak">Banyak kotoran</option></select></div></div>
 <label class="f">Mutu</label><select class="i" id="wGrade" ${H('t_grade')}><option>A</option><option selected>B</option><option>C</option></select>
 <div class="card soil sm" id="wInfo" style="margin-top:10px"></div>
 <div class="grid2"><button class="btn d" data-act="weighReject" data-arg="${r.id}" ${H('t_reject')}>Tolak</button><button class="btn p" data-act="weighSave" data-arg="${r.id}" ${H('t_accept')}>Terima & beri poin</button></div>
 <button class="btn o full mt" data-act="sheetNo" ${H('sh_close')}>Tutup</button>`);
 const upd=e=>{if(!e||e.target.id!=='wGrade')$('#wGrade').value=gradeOf(+$('#wMoist').value,$('#wClean').value);const kg=+$('#wKg').value||0,g=$('#wGrade').value,t=$('#wType').value;
  const diff=r.pickedKg?Math.abs(kg-r.pickedKg)/r.pickedKg:0;
  $('#wInfo').innerHTML=`Poin: <b>${fmt(Math.round(kg/100*S.settings.poinPer100*MULT[g]))}</b> (mutu ${g})<br>Jalur olahan: ${BIO[t].t.map(x=>TECH[x].n).join(' / ')}${diff>.15?`<div class="warnline">Selisih ${fmt(diff*100)}% dari berat dimuat driver (${fmt(r.pickedKg)} kg). Akan ditandai untuk pemeriksaan.</div>`:''}`};
 ['wKg','wType','wMoist','wClean','wGrade'].forEach(i=>$('#'+i).addEventListener('input',upd));upd()};
A.weighSave=el=>{const r=S.requests.find(x=>x.id===el.dataset.arg),kg=Math.round(+$('#wKg').value||0),moist=Math.round(+$('#wMoist').value||0);
 if(kg<=0){toast('Isi berat aktual.');return}if(moist<0||moist>90){toast('Kadar air 0–90%.');return}
 const g=$('#wGrade').value;Object.assign(r,{actualKg:kg,type:$('#wType').value,moist,clean:$('#wClean').value,grade:g,points:Math.round(kg/100*S.settings.poinPer100*MULT[g]),weighedAt:now(),weigherId:me().id});
 r.flags=(r.flags||[]).filter(f=>!/^Selisih/.test(f));if(r.pickedKg){const d=Math.abs(kg-r.pickedKg)/r.pickedKg;if(d>.15)r.flags.push(`Selisih berat ${fmt(d*100)}% (dimuat ${fmt(r.pickedKg)} kg, ditimbang ${fmt(kg)} kg)`)}
 setStatus(r,'diterima');addBlock('TIMBANG',r.id,`${BIO[r.type].n} ${kg} kg mutu ${g}, +${r.points} poin untuk ${mem(r.memberId).name}${r.flags.length?' [ditandai]':''}`);
 notify(r.memberId,`Setoran ${BIO[r.type].n} ditimbang ${fmt(kg)} kg, mutu ${g}. +${fmt(r.points)} poin masuk.`,r.id);save();closeSheet();render();toast(`Diterima. +${r.points} poin untuk petani.`)};
A.weighReject=el=>{const id=el.dataset.arg;closeSheet();ask('Tolak setoran?','Petani tidak mendapat poin untuk setoran ini.','Tolak',()=>{const r=S.requests.find(x=>x.id===id);r.points=0;r.weighedAt=now();setStatus(r,'ditolak');addBlock('TIMBANG',r.id,'Setoran ditolak saat klasifikasi');notify(r.memberId,`Setoran ${BIO[r.type].n} ditolak saat klasifikasi (misal tercampur sampah). Hubungi hub untuk info.`,r.id);save();render();toast('Setoran ditolak.')},true)};
A.newBatch=()=>{const raw=rawStock(),techs=Object.keys(TECH).filter(t=>Object.keys(BIO).some(b=>BIO[b].t.includes(t)&&raw[b]>0));
 if(!techs.length){toast('Belum ada bahan siap olah. Timbang setoran dulu.');return}
 openSheet(`<h3>Batch baru</h3><label class="f">Teknologi</label><select class="i" id="bTech" ${H('pr_tech')}>${techs.map(t=>`<option value="${t}">${TECH[t].n}</option>`).join('')}</select>
 <label class="f">Bahan</label><select class="i" id="bType" ${H('pr_btype')}></select>
 <label class="f">Jumlah bahan (kg)</label><input class="i" id="bKg" type="number" min="1" ${H('pr_bkg')}>
 <div class="sm mut" id="bEst" style="margin:6px 0"></div>
 <label class="f">Checklist SOP</label><div id="bSop" ${H('pr_sop')}></div>
 <div class="grid2" style="margin-top:10px"><button class="btn o" data-act="sheetNo" ${H('sh_close')}>Batal</button><button class="btn p" data-act="batchSave" ${H('pr_start')}>Mulai batch</button></div>`);
 const fillT=()=>{const t=$('#bTech').value,bs=Object.keys(BIO).filter(b=>BIO[b].t.includes(t)&&raw[b]>0);
  $('#bType').innerHTML=bs.map(b=>`<option value="${b}">${BIO[b].n} (${fmt(raw[b])} kg)</option>`).join('');
  $('#bSop').innerHTML=TECH[t].sop.map(s=>`<label class="chk"><input type="checkbox" class="sopc"><span class="sm">${esc(s)}</span></label>`).join('');fillK()};
 const fillK=()=>{const b=$('#bType').value;$('#bKg').value=Math.floor(raw[b]||0);est()};
 const est=()=>{const T=TECH[$('#bTech').value],kg=+$('#bKg').value||0,P=PROD[T.p],src=allocate($('#bType').value,kg);$('#bEst').innerHTML=`Perkiraan hasil: ${fmt(kg/1000*T.y[0],1)}–${fmt(kg/1000*T.y[1],1)} ${P.u} ${P.n}<br>Asal bahan: ${src.length} setoran dari ${new Set(src.map(x=>x.memberId)).size} petani (urut setoran terlama)`};
 $('#bTech').addEventListener('change',fillT);$('#bType').addEventListener('change',fillK);$('#bKg').addEventListener('input',est);fillT()};
A.batchSave=()=>{const t=$('#bTech').value,b=$('#bType').value,kg=Math.round(+$('#bKg').value||0),raw=rawStock();
 if(!b){toast('Pilih bahan.');return}if(kg<=0){toast('Isi jumlah bahan.');return}if(kg>raw[b]){toast(`Melebihi stok bahan (${fmt(raw[b])} kg).`);return}
 if([...document.querySelectorAll('.sopc')].some(c=>!c.checked)){toast('Centang semua butir SOP dulu.');return}
 const x={id:uid('BCH'),tech:t,type:b,kg,status:'berjalan',start:now(),sources:allocate(b,kg),sensors:[],operatorId:me().id,sync:false};S.batches.push(x);
 addBlock('BATCH',x.id,`${TECH[t].n}: ${kg} kg ${BIO[b].n} dari ${x.sources.length} setoran, SOP lengkap`);save();closeSheet();render();toast('Batch dimulai.')};
A.sensor=el=>{const b=S.batches.find(x=>x.id===el.dataset.arg),sen=TECH[b.tech].sen;
 openSheet(`<h3>Catat sensor</h3><p class="sm mut">${b.id} · ${TECH[b.tech].n}</p>
 <div class="grid2"><div><label class="f">Suhu (°C)</label><input class="i" id="snT" type="number" step="0.1" ${sen.t?'':'disabled placeholder="-"'}></div><div><label class="f">Kelembapan / kadar air (%)</label><input class="i" id="snH" type="number" step="0.1" ${sen.h?'':'disabled placeholder="-"'}></div></div>
 <p class="sm mut">Rentang acuan: ${sen.t?`suhu ${sen.t[0]}–${sen.t[1]} °C`:''}${sen.t&&sen.h?' · ':''}${sen.h?`kelembapan ${sen.h[0]}–${sen.h[1]}%`:''}. Nilai bisa diisi manual atau dari sensor IoT.</p>
 <label class="f">Catatan</label><input class="i" id="snN" maxlength="80" placeholder="contoh: tumpukan dibalik">
 <div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo">Batal</button><button class="btn p" data-act="sensorSave" data-arg="${b.id}">Simpan</button></div>`)};
A.sensorSave=el=>{const b=S.batches.find(x=>x.id===el.dataset.arg),sen=TECH[b.tech].sen,tv=$('#snT').value,hv=$('#snH').value;
 const temp=tv===''?null:+tv,hum=hv===''?null:+hv;if(temp==null&&hum==null){toast('Isi minimal satu nilai sensor.');return}
 const w=[];if(temp!=null&&sen.t&&(temp<sen.t[0]||temp>sen.t[1]))w.push(`suhu di luar ${sen.t[0]}–${sen.t[1]} °C`);if(hum!=null&&sen.h&&(hum<sen.h[0]||hum>sen.h[1]))w.push(`kelembapan di luar ${sen.h[0]}–${sen.h[1]}%`);
 const s={t:now(),temp,hum,note:$('#snN').value.trim(),warn:w.join(', ')};(b.sensors=b.sensors||[]).push(s);b.sync=false;
 addBlock('SENSOR',b.id,`${temp!=null?temp+' °C ':''}${hum!=null?hum+'% ':''}${s.warn?'['+s.warn+']':''}`.trim());save();closeSheet();render();toast(s.warn?'Tercatat. Perhatian: '+s.warn+'.':'Sensor tercatat, dalam rentang acuan.')};
A.finishBatch=el=>{const b=S.batches.find(x=>x.id===el.dataset.arg),T=TECH[b.tech],P=PROD[T.p];
 openSheet(`<h3>Hasil batch ${b.id}</h3><p class="sm mut">${T.n} · ${fmt(b.kg)} kg ${BIO[b.type].n}</p>
 <label class="f">Hasil aktual (${P.u} ${P.n})</label><input class="i" id="oQty" type="number" min="0" step="0.1" value="${(b.kg/1000*(T.y[0]+T.y[1])/2).toFixed(1)}" ${H('pr_oqty')}>
 <p class="sm mut">Rentang wajar: ${fmt(b.kg/1000*T.y[0],1)}–${fmt(b.kg/1000*T.y[1],1)} ${P.u}</p>
 <label class="f">Hasil QC</label><select class="i" id="oQc" ${H('pr_qc')}><option value="komersial">Lulus, mutu komersial</option><option value="komunitas">Lulus, untuk komunitas</option><option value="gagal">Gagal mutu</option></select>
 <div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo" ${H('sh_close')}>Batal</button><button class="btn p" data-act="finishSave" data-arg="${b.id}" ${H('pr_save')}>Simpan hasil</button></div>`)};
A.finishSave=el=>{const b=S.batches.find(x=>x.id===el.dataset.arg),q=+$('#oQty').value;if(!(q>=0)||$('#oQty').value===''){toast('Isi hasil aktual.');return}
 const T=TECH[b.tech];b.out=Math.round(q*10)/10;b.qc=$('#oQc').value;b.status='selesai';b.end=now();b.sync=false;b.mrv=T.p==='biochar'&&b.qc!=='gagal'&&b.out>0;
 addBlock('OUTPUT',b.id,`${b.out} ${PROD[T.p].u} ${PROD[T.p].n}, QC ${b.qc}${b.mrv?`, siap MRV ±${fmt(co2Of(b),1)} kg CO2e`:''}`);save();closeSheet();render();toast(b.qc==='gagal'?'Batch dicatat gagal mutu.':'Hasil masuk stok.')};
A.issueToken=el=>{const id=el.dataset.arg;const b=S.batches.find(x=>x.id===id);const co2=co2Of(b);
 ask('Terbitkan token karbon?',`±<b>${fmt(co2,1)} kg CO₂e</b> dari ${fmt(b.out,1)} kg biochar ${esc(b.id)} dibagi ke ${new Set((b.sources||[]).map(x=>x.memberId)).size} petani pemasok sesuai porsi bahan. Tercatat permanen di ledger.`,'Terbitkan',()=>{
  if(S.tokens.some(t=>t.batchId===b.id)){toast('Token batch ini sudah terbit.');return}
  const tot=(b.sources||[]).reduce((a,x)=>a+x.kg,0)||1,agg={};(b.sources||[]).forEach(x=>agg[x.memberId]=(agg[x.memberId]||0)+x.kg);
  const t={id:uid('KRB'),batchId:b.id,co2:Math.round(co2*10)/10,t:now(),by:me().id,alloc:Object.keys(agg).map(k=>({memberId:k,co2:Math.round(co2*agg[k]/tot*10)/10})),sync:false};S.tokens.push(t);
  addBlock('TOKEN_KARBON',t.id,`${t.co2} kg CO2e dari ${b.id}; dibagi ke ${t.alloc.length} petani`);t.alloc.forEach(a=>notify(a.memberId,`Anda mendapat bagian kredit karbon ±${fmt(a.co2,1)} kg CO₂e dari biochar ${b.id} (token ${t.id}).`,t.id));
  save();render();toast('Token karbon terbit.')})};
A.distKom=el=>{const p=el.dataset.arg,P=PROD[p],pet=S.members.filter(m=>m.role==='petani');if(!pet.length){toast('Belum ada anggota petani.');return}
 openSheet(`<h3>Jalur komunitas: ${P.n}</h3><label class="f">Anggota penerima</label><select class="i" id="dMem">${pet.map(m=>`<option value="${m.id}">${esc(m.name)} · ${esc(m.desa)}</option>`).join('')}</select>
 <label class="f">Jumlah (${P.u}) · stok ${fmt(stock()[p],1)}</label><input class="i" id="dQty" type="number" min="0.1" step="0.1">
 <label class="f">Keperluan</label><select class="i" id="dNote"><option>Substitusi input lahan</option><option>Pakan ternak</option><option>Demo plot</option></select>
 <div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo">Batal</button><button class="btn p" data-act="distSave" data-arg="${p}" data-ch="komunitas" ${H('di_save')}>Simpan</button></div>`)};
A.distPasar=el=>{const p=el.dataset.arg,P=PROD[p];
 openSheet(`<h3>Jalur pasar: ${P.n}</h3><label class="f">Mitra pembeli</label><input class="i" id="dMitra" list="mitraL" maxlength="50" placeholder="contoh: Kafe & restoran lokal"><datalist id="mitraL"><option>Kafe & restoran lokal</option><option>Kelompok hortikultura</option><option>Pasar tani</option><option>UMKM industri</option><option>Mitra riset</option></datalist>
 <label class="f">Jumlah (${P.u}) · stok ${fmt(stock()[p],1)}</label><input class="i" id="dQty" type="number" min="0.1" step="0.1">
 <label class="f">Harga per ${P.u} (Rp)</label><input class="i" id="dPrice" type="number" min="0">
 <div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo">Batal</button><button class="btn p" data-act="distSave" data-arg="${p}" data-ch="pasar" ${H('di_save')}>Simpan</button></div>`)};
A.distSave=el=>{const p=el.dataset.arg,ch=el.dataset.ch,q=Math.round((+$('#dQty').value||0)*10)/10,stk=stock()[p];
 if(q<=0){toast('Isi jumlah.');return}if(q>stk+1e-9){toast(`Melebihi stok (${fmt(stk,1)}).`);return}
 const d={id:uid('DST'),product:p,qty:q,channel:ch,t:now(),by:me().id,sync:false};
 if(ch==='pasar'){d.partner=$('#dMitra').value.trim();d.price=Math.max(0,+$('#dPrice').value||0);if(!d.partner){toast('Isi nama mitra.');return}}else{d.memberId=$('#dMem').value;d.note=$('#dNote').value}
 S.dist.push(d);addBlock('DISTRIBUSI',d.id,`${q} ${PROD[p].u} ${PROD[p].n} via ${ch}${ch==='pasar'?' ke '+d.partner+' '+rp(q*d.price):' ke '+mem(d.memberId).name}`);
 if(ch==='komunitas')notify(d.memberId,`Anda menerima ${fmt(q,1)} ${PROD[p].u} ${PROD[p].n} (${d.note}) dari hub.`,d.id);save();closeSheet();render();toast('Distribusi tercatat.')};
A.handover=el=>{const r=S.redeem.find(x=>x.id===el.dataset.arg);r.status='diserahkan';r.sync=false;addBlock('SERAH',r.id,`${r.item} diserahkan ke ${mem(r.memberId).name}`);notify(r.memberId,`${r.item} sudah Anda ambil di hub. Terima kasih!`,r.id);save();render();toast('Ditandai sudah diserahkan.')};
A.addMember=()=>{openSheet(`<h3>Tambah anggota</h3><label class="f">Nama</label><input class="i" id="mName" maxlength="40">
 <label class="f">Peran</label><select class="i" id="mRole">${Object.keys(ROLES).map(k=>`<option value="${k}">${ROLES[k].n}</option>`).join('')}</select>
 <div class="grid2"><div><label class="f">Nomor HP (opsional)</label><input class="i" id="mPhone" type="tel" maxlength="16"></div><div><label class="f">PIN awal</label><input class="i" id="mPin" type="text" inputmode="numeric" maxlength="6" value="${DEMO_PIN}"></div></div>
 <p class="sm mut">Tanpa HP: anggota tetap tercatat dan setor lewat kader/SMS.</p>${wilFields('m',{kabId:S.settings.hubKabId})}
 <div class="grid2" style="margin-top:14px"><button class="btn o" data-act="sheetNo">Batal</button><button class="btn p" data-act="memberSave">Simpan</button></div>`);wireWil('m',{kabId:S.settings.hubKabId})};
A.memberSave=()=>{const n=$('#mName').value.trim(),ph=normPhone($('#mPhone').value),pin=$('#mPin').value.trim();if(!n){toast('Isi nama.');return}
 if(ph&&(ph.length<10||S.members.some(x=>x.phone===ph))){toast('Nomor HP tidak valid atau sudah terdaftar.');return}if(ph&&!/^\d{4,6}$/.test(pin)){toast('PIN awal 4–6 angka.');return}
 const w=readWil('m');if(!w)return;const m=mkMember(Object.assign({name:n,phone:ph,pin:ph?pin:'',role:$('#mRole').value,addedBy:me().id},w));delete m.pin;S.members.push(m);
 addBlock('REGISTRASI',m.id,`${n} (${ROLES[m.role].n}) ${locText(m)}`);save();closeSheet();render();toast('Anggota ditambahkan.')};
A.trace=()=>{const q=$('#trIn').value.trim().toUpperCase();$('#trOut').innerHTML=traceHtml(q)};
A.verify=()=>{const k=verifyChain(),el=$('#vRes');if(k<0){el.innerHTML='<b style="color:var(--g)">Rantai utuh, tidak ada manipulasi</b>';toast('Rantai ledger utuh.')}else{el.innerHTML=`<b style="color:var(--bad)">Rantai rusak di blok #${k}</b>`;toast('Ditemukan ketidaksesuaian pada ledger.')}};
A.saveSettings=()=>{const p=Math.round(+$('#stPoin').value),t=Math.round(+$('#stTarif').value),c=+$('#stC').value,pm=+$('#stPerm').value;
 if(!(p>=1&&p<=1000)){toast('Poin per 100 kg: 1–1000.');return}if(!(t>=0&&t<=100000)){toast('Tarif driver tidak valid.');return}if(!(c>=10&&c<=95)||!(pm>=10&&pm<=100)){toast('Faktor karbon tidak valid.');return}
 Object.assign(S.settings,{poinPer100:p,tarifDriver:t,hubKabId:$('#stHub').value,karbonC:c/100,permanen:pm/100});addBlock('PENGATURAN','SET',`poin ${p}/100kg, tarif ${t}, hub ${kabName(S.settings.hubKabId)}, C ${c}%, permanen ${pm}%`);save();render();toast('Pengaturan disimpan.')};

/* --- sinkron & data --- */
function doSync(){COLS.forEach(c=>S[c].forEach(x=>x.sync=true));S.lastSync=now();save()}
function autoSync(silent){if(online()&&unsynced()){doSync();if(!silent)toast('Data otomatis terkirim.');updTop()}}
function updTop(){const d=document.querySelector('#top .dot');if(d){const u=unsynced();d.style.background=!online()?'#9aa29d':u?'#ffd166':'#7ee2a1'}}
A.syncNow=()=>{if(!online()){toast('Tidak ada sinyal. Data aman di HP; coba lagi nanti atau pakai paket P2P.');return}const u=unsynced();doSync();render();toast(u?`${u} data terkirim ke server koperasi.`:'Semua data sudah terkirim.')};
A.toggleOffline=el=>{S.settings.forceOffline=el.checked;save();setTimeout(render,0);toast(el.checked?'Mode tanpa sinyal (simulasi) aktif.':'Sinyal kembali (simulasi).')};
const P2P_COLS=['members','requests','batches','dist','redeem','tokens'];
A.p2pExport=()=>{const pay={};P2P_COLS.forEach(c=>pay[c]=S[c].filter(x=>!x.sync).map(x=>c==='members'?Object.assign({},x,{pinH:undefined,salt:undefined}):x));const n=Object.values(pay).reduce((a,x)=>a+x.length,0);
 const code='EGO2:'+btoa(unescape(encodeURIComponent(JSON.stringify(pay))));const o=$('#p2pOut');o.value=code;o.style.display='block';$('#p2pCopy').style.display='flex';toast(n?`Paket berisi ${n} data dibuat.`:'Semua data sudah terkirim; paket kosong.')};
A.p2pCopy=()=>{const o=$('#p2pOut');o.focus();o.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}
 if(!ok&&navigator.clipboard){navigator.clipboard.writeText(o.value).then(()=>toast('Paket disalin.'),()=>toast('Tekan lama teks lalu pilih Salin.'));return}toast(ok?'Paket disalin.':'Tekan lama teks lalu pilih Salin.')};
A.p2pImport=()=>{const v=$('#p2pIn').value.trim();if(!/^EGO[12]:/.test(v)){toast('Kode paket tidak valid (harus diawali EGO2:).');return}
 let pay;try{pay=JSON.parse(decodeURIComponent(escape(atob(v.slice(5)))))}catch(e){toast('Kode paket rusak atau tidak lengkap.');return}
 let n=0;P2P_COLS.forEach(c=>(pay[c]||[]).forEach(x=>{if(x&&x.id&&!S[c].some(y=>y.id===x.id)){x.sync=false;S[c].push(x);n++}}));
 if(n)addBlock('P2P_TERIMA','P2P',`${n} data diterima dari perangkat lain`);save();render();toast(n?`${n} data baru digabungkan.`:'Tidak ada data baru.')};
A.backup=()=>{try{const blob=new Blob([JSON.stringify(S)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='enviro-go-cadangan-'+isoDay(0)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('Berkas cadangan diunduh.')}catch(e){toast('Gagal membuat cadangan di perangkat ini.')}};
A.restore=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{let d;try{d=JSON.parse(rd.result)}catch(err){toast('Berkas cadangan rusak.');return}
 if(!d||d.v!==2||!Array.isArray(d.ledger)){toast('Bukan berkas cadangan enviro.go.');return}
 ask('Pulihkan cadangan?',`Data di HP diganti isi cadangan (${d.requests.length} setoran, ${d.ledger.length} blok ledger).`,'Pulihkan',()=>{const sess=S.session;S=Object.assign(fresh(),d);S.settings=Object.assign(fresh().settings,d.settings||{});S.session=sess;save();render();toast('Cadangan dipulihkan.')},true)};rd.readAsText(f)};
A.loadDemo=()=>ask('Muat data contoh?','Akun dan data simulasi (setoran, batch, distribusi) ditambahkan. Akun demo memakai PIN 1234.','Muat',()=>{seedDemo();save();render();toast('Data contoh dimuat.')});
A.clearData=()=>ask('Reset data ke 0?','Setoran, poin, batch, stok, distribusi, token, notifikasi, dan ledger dikosongkan. Semua akun tetap. <b>Tidak bisa dibatalkan.</b>','Reset ke 0',()=>{
 Object.assign(S,{requests:[],batches:[],dist:[],redeem:[],tokens:[],notif:[],ledger:[],lastSync:null});F={type:null,kg:0,unit:'kg',loc:null,locEdit:false,geo:null};
 S.members.forEach(m=>{m.sync=false;addBlock('REGISTRASI',m.id,`${m.name} (${ROLES[m.role].n}) ${locText(m)}`)});save();navGo('/home');toast('Data direset. Semua angka mulai dari 0.')},true);
A.resetAll=()=>ask('Hapus semua data?','Seluruh data di HP ini, termasuk semua akun di ketiga aplikasi, dihapus permanen. <b>Tidak bisa dibatalkan.</b>','Hapus permanen',()=>{store.del(KEY);S=fresh();F={type:null,kg:0,unit:'kg',loc:null,locEdit:false,geo:null};STACK=['/welcome'];go('/welcome',true);toast('Semua data dihapus.')},true);

/* --- USSD & SMS --- */
A.ussdKey=el=>{const k=el.dataset.arg;if(k==='DEL')U.buf=U.buf.slice(0,-1);else if(U.buf.length<12)U.buf+=k;uDraw()};
A.ussdReset=()=>{U={scr:'idle',buf:'',ctx:{}};uDraw()};
A.ussdSend=()=>{const b=U.buf;U.buf='';
 if(U.scr==='idle'){if(b===USSD_CODE)U.scr='menu';else{U.scr='msg';U.msg=`Kode tidak dikenal.\nKetik ${USSD_CODE}`}}
 else if(U.scr==='menu'){if(b==='1')U.scr='jenis';else if(b==='2'){U.scr='msg';U.msg=`Poin Anda: ${fmt(pointsOf(me().id))}`}
  else if(b==='3'){const l=S.requests.filter(r=>r.memberId===me().id).sort((a,c)=>c.created-a.created)[0];U.scr='msg';U.msg=l?`${BIO[l.type].n} ${fmt(l.kg)} kg\nStatus: ${STAT[l.status]}`:'Belum ada setoran.'}
  else if(b==='0'){U.scr='msg';U.msg='Terima kasih.'}else{U.scr='msg';U.msg='Pilihan tidak valid.'}}
 else if(U.scr==='jenis'){const i=+b-1;if(UK[i]){U.ctx.type=UK[i];U.scr='kg'}else{U.scr='msg';U.msg='Pilihan tidak valid.'}}
 else if(U.scr==='kg'){const kg=Math.round(+b);if(kg>0&&kg<=20000){U.ctx.kg=kg;U.scr='ok'}else{U.scr='msg';U.msg='Berat tidak valid (1–20000).'}}
 else if(U.scr==='ok'){if(b==='1'){const r=mkReq(U.ctx.type,U.ctx.kg,'USSD');U.scr='msg';U.msg=`Setoran diterima.\nKode: ${r.id}\nDriver akan dijadwalkan.`}else{U.scr='msg';U.msg='Dibatalkan.'}}
 uDraw()};
function mkReq(type,kg,ch){const m=me(),r={id:uid('STR'),memberId:m.id,type,kg,kabId:m.kabId,kecId:m.kecId,kec:m.kec,desaId:m.desaId,desa:m.desa,geo:null,date:isoDay(1),note:'',status:'menunggu',hist:[{s:'menunggu',t:now()}],created:now(),channel:ch,sync:false};
 S.requests.push(r);addBlock('SETORAN',r.id,`${BIO[type].n} ${kg} kg via ${ch} dari ${locText(m)}`);save();return r}
A.smsSend=()=>{const t=$('#smsIn').value.trim().toUpperCase().split(/\s+/),o=$('#smsOut');
 if(t[0]==='POIN'){o.innerHTML=`Balasan: Poin Anda ${fmt(pointsOf(me().id))}.`;return}
 const ty=t[1]?UK.find(k=>k.toUpperCase()===t[1]):null,kg=Math.round(+t[2]);
 if(t[0]!=='SETOR'||!ty||!(kg>0&&kg<=20000)){o.innerHTML='Balasan: Format salah. Contoh: SETOR JERAMI 500';return}
 const r=mkReq(ty,kg,'SMS');o.innerHTML=`Balasan: Setoran ${BIO[ty].n} ${fmt(kg)} kg diterima. Kode ${esc(r.id)}.`;$('#smsIn').value=''};

/* ================== DATA CONTOH ================== */
function seedDemo(){
 if(S.members.some(x=>x.phone===DEMO_PHONE.petani))return;
 const D=86400000,t0=now()-12*D;
 const mk=(name,role,phone,kabId,kec,desa,kel)=>{const m=mkMember({name,role,phone,pin:phone?DEMO_PIN:'',kabId,kecId:'',kec,desaId:'',desa,kel:kel||'',created:t0});delete m.pin;m.sync=true;S.members.push(m);addBlock('REGISTRASI',m.id,`${name} (${ROLES[role].n}) ${locText(m)}`);return m};
 const P=[mk('Pak Slamet (demo)','petani',DEMO_PHONE.petani,'3506','Pare','Tulungrejo','Poktan Tani Makmur'),mk('Bu Sri (demo)','petani','081200000002','3518','Sukomoro','Sukomoro','Poktan Sri Rejeki'),mk('Pak Darmo (demo)','petani','081200000003','3521','Paron','Paron','Poktan Ngudi Mulyo'),mk('Pak Tono (demo)','petani','081200000004','3505','Kanigoro','Kanigoro','Poktan Tunas Harapan'),mk('Bu Yuli (demo)','petani','081200000005','3507','Dampit','Dampit','Poktan Kopi Lereng'),mk('Mbah Karto (tanpa HP)','petani','','3504','Ngunut','Ngunut')];
 const drv=mk('Mas Bayu (demo)','driver',DEMO_PHONE.driver,'3506','Pare','Pelem');const hub=mk('Mbak Rina (demo)','hub',DEMO_PHONE.hub,'3506','Pare','Pare');mk('Dinas Pertanian (demo)','pemantau','081200000030','3506','Ngasem','Ngasem');
 const mkR=(m,type,kg,st,dd)=>{const r={id:uid('STR'),memberId:m.id,type,kg,kabId:m.kabId,kecId:'',kec:m.kec,desaId:'',desa:m.desa,geo:null,date:isoDay(1),note:'',status:'menunggu',hist:[{s:'menunggu',t:now()-dd*D}],created:now()-dd*D,channel:m.phone?'aplikasi':'SMS',sync:true};S.requests.push(r);addBlock('SETORAN',r.id,`${BIO[type].n} ${kg} kg dari ${locText(r)}`);
  if(st!=='menunggu'){r.sched={date:isoDay(0),trip:1,order:1,veh:'pickup',rit:1};r.hist.push({s:'dijadwalkan',t:now()-(dd-1)*D});r.status='dijadwalkan';r.driverId=drv.id}
  if(st==='dijemput'||st==='diterima'){r.pickedKg=kg;r.pickedAt=now()-(dd-1)*D;r.hist.push({s:'dijemput',t:r.pickedAt});r.status='dijemput';addBlock('JEMPUT',r.id,`${kg} kg dimuat oleh ${drv.name}`)}
  if(st==='diterima'){const ak=Math.round(kg*.96),g=['A','B','B','C'][Math.floor(Math.random()*4)];Object.assign(r,{actualKg:ak,moist:g==='A'?18:g==='B'?28:40,clean:g==='A'?'bersih':'sedikit',grade:g,points:Math.round(ak/100*S.settings.poinPer100*MULT[g]),weighedAt:now()-(dd-2)*D,status:'diterima',flags:[]});r.hist.push({s:'diterima',t:r.weighedAt});addBlock('TIMBANG',r.id,`${BIO[r.type].n} ${ak} kg mutu ${g}, +${r.points} poin`);notify(m.id,`Setoran ${BIO[type].n} ditimbang ${fmt(ak)} kg, mutu ${g}. +${r.points} poin masuk.`,r.id)}
  return r};
 mkR(P[0],'jerami',1500,'diterima',11);mkR(P[1],'sekam',1200,'diterima',10);mkR(P[2],'jerami',900,'diterima',9);mkR(P[3],'tongkol',800,'diterima',8);mkR(P[4],'kopi',400,'diterima',8);mkR(P[0],'bagasse',1000,'diterima',7);mkR(P[5],'jerami',600,'diterima',6);mkR(P[3],'sekam',500,'diterima',6);
 mkR(P[1],'jerami',500,'dijemput',3);mkR(P[3],'campuran',300,'dijemput',2);
 mkR(P[2],'jerami',700,'menunggu',1);mkR(P[4],'kakao',250,'menunggu',1);mkR(P[0],'sekam',450,'menunggu',1);mkR(P[3],'tongkol',350,'menunggu',0);
 const mkB=(tech,type,kg,out,qc,dd,done,temps)=>{const b={id:uid('BCH'),tech,type,kg,status:'berjalan',start:now()-dd*D,sources:allocate(type,kg),sensors:(temps||[]).map((v,i)=>({t:now()-(dd-i*.5)*D,temp:v,hum:null,note:'',warn:''})),operatorId:hub.id,sync:true};S.batches.push(b);addBlock('BATCH',b.id,`${TECH[tech].n}: ${kg} kg ${BIO[type].n}, SOP lengkap`);
  if(done){Object.assign(b,{status:'selesai',out,qc,end:now()-(dd-3)*D,mrv:TECH[tech].p==='biochar'&&qc!=='gagal'});addBlock('OUTPUT',b.id,`${out} ${PROD[TECH[tech].p].u} ${PROD[TECH[tech].p].n}, QC ${qc}`)}return b};
 mkB('kompos','jerami',1000,500,'komersial',8,true,[52,58,61]);mkB('biochar','sekam',800,240,'komersial',7,true,[420,510,480]);mkB('briket','tongkol',500,450,'komersial',6,true);mkB('silase','jerami',400,0,'',2,false,[31]);
 const dp={id:uid('DST'),product:'briket',qty:150,channel:'pasar',partner:'Kafe & restoran lokal',price:4000,t:now()-3*D,by:hub.id,sync:true};S.dist.push(dp);addBlock('DISTRIBUSI',dp.id,'150 kg Biobriket via pasar ke Kafe & restoran lokal');
 const dk={id:uid('DST'),product:'kompos',qty:100,channel:'komunitas',memberId:P[0].id,note:'Demo plot',t:now()-2*D,by:hub.id,sync:true};S.dist.push(dk);addBlock('DISTRIBUSI',dk.id,`100 kg Kompos via komunitas ke ${P[0].name} (demo plot)`);
}

/* ================== EVENT ================== */
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act],[data-help]');if(!el)return;
 const inPop=el.closest('#helpWrap,#tour');
 if(S.settings.helpMode&&!inPop&&el.dataset.help&&el.dataset.act!=='helpToggle'){e.preventDefault();e.stopPropagation();showHelp(el.dataset.help);return}
 const act=el.dataset.act;if(!act)return;if(el.disabled)return;const f=A[act];if(!f)return;
 if(!(el.tagName==='INPUT'&&el.type==='checkbox'))e.preventDefault();
 try{const r=f(el,e);if(r&&r.catch)r.catch(err=>{console.error(err);toast('Terjadi kesalahan: '+err.message)})}catch(err){console.error(err);toast('Terjadi kesalahan: '+err.message)}
},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const id=e.target.id;if(id==='smsIn')A.smsSend();else if(id==='lPin')A.login();else if(id==='trIn')A.trace()});
$('#sheetWrap').addEventListener('click',e=>{if(e.target.id==='sheetWrap')closeSheet()});
$('#helpWrap').addEventListener('click',e=>{if(e.target.id==='helpWrap')$('#helpWrap').classList.remove('on')});
window.addEventListener('online',()=>{autoSync();if(ROUTE.p==='/sinkron')render();else updTop()});
window.addEventListener('offline',()=>{if(ROUTE.p==='/sinkron')render();else updTop()});
/* tiga aplikasi di satu HP berbagi data: muat ulang saat aplikasi lain mengubahnya */
const busy=()=>$('#sheetWrap').classList.contains('on')||(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
window.addEventListener('storage',e=>{if(e.key===KEY){S=load();if(!busy())render()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){const raw=store.get(KEY);if(raw&&raw!==JSON.stringify(S)){S=load();if(!busy())render()}}});
setInterval(()=>autoSync(),20000);
window.addEventListener('resize',()=>{if($('#tour').classList.contains('on'))tourShow()});
render();
})();
