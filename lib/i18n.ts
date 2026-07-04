// Internationalization for HealthLens.
// Indonesian ("id") is the default language; English ("en") is available too.

export type Lang = "id" | "en";
export type Theme = "light" | "dark";

export const LANGS: Lang[] = ["id", "en"];

// Locale strings for Intl date formatting.
export const LOCALE: Record<Lang, string> = {
  id: "id-ID",
  en: "en-US",
};

type Dict = Record<string, string>;

const en: Dict = {
  "app.tagline": "See your health clearly.",

  "nav.dashboard": "Dashboard",
  "nav.add": "Add",
  "nav.history": "History",
  "nav.references": "References",

  "action.add": "Add",
  "action.save": "Save",
  "action.cancel": "Cancel",
  "action.addMeasurement": "Add measurement",
  "action.saveMeasurement": "Save measurement",

  "disclaimer":
    "HealthLens is for tracking only and does not replace medical advice.",

  "type.glucose": "Blood Glucose",
  "type.uric_acid": "Uric Acid",
  "type.cholesterol": "Total Cholesterol",
  "type.weight": "Weight",
  "type.blood_pressure": "Blood Pressure",

  "typeShort.glucose": "Glucose",
  "typeShort.uric_acid": "Uric Acid",
  "typeShort.cholesterol": "Cholesterol",
  "typeShort.weight": "Weight",
  "typeShort.blood_pressure": "Blood Pressure",

  "context.general": "General",
  "context.fasting": "Fasting / Before meal",
  "context.after_meal": "2 hours after meal",

  "status.normal": "Normal",
  "status.prediabetes": "Prediabetes",
  "status.diabetes": "Diabetes range",
  "status.low": "Low",
  "status.high": "High",
  "status.good": "Good",
  "status.borderline_high": "Borderline high",
  "status.elevated": "Elevated",
  "status.recorded": "Recorded",

  "summary.noData": "No data yet",
  "card.headroom": "{gap} {unit} below upper limit ({limit})",
  "card.normalRange": "Normal: {range}",

  "add.title": "Add measurement",
  "add.subtitle": "Record a new home health reading.",
  "add.field.type": "Measurement type",
  "add.field.datetime": "Date & time",
  "add.field.value": "Value",
  "add.field.systolic": "Systolic",
  "add.field.diastolic": "Diastolic",
  "add.field.unit": "Unit",
  "add.field.context": "Context",
  "add.field.notes": "Notes",
  "add.field.optional": "(optional)",
  "add.notesPlaceholder": "Anything worth remembering about this reading…",
  "add.error.datetime": "Date and time is required.",
  "add.error.number": "Enter a valid number.",
  "add.error.positive": "Value must be greater than zero.",

  "history.title": "History",
  "history.subtitle": "All your recorded measurements, newest first.",
  "history.filter.all": "All",
  "history.deleteAria": "Delete record",
  "history.emptyAll.title": "No measurements yet",
  "history.emptyAll.subtitle": "Add your first reading to start tracking.",
  "history.emptyFiltered.title": "No measurements of this type",
  "history.emptyFiltered.subtitle":
    "Try a different filter or add a new reading.",

  "references.title": "Reference ranges",
  "references.subtitle":
    "The default ranges HealthLens uses to color-code your readings.",
  "references.glucose.fasting": "Fasting / before meal",
  "references.glucose.postmeal": "2 hours after meal",
  "references.uric.subtitle": "Male range used as default",
  "references.row.maleNormal": "Male normal",
  "references.row.femaleNormal": "Female normal",
  "references.row.trackingOnly": "Tracking only",
  "references.row.trackingOnlyRange": "No status range applied",
  "references.bp.normal": "Systolic < 120 and diastolic < 80",
  "references.bp.elevated": "Systolic 120–129 and diastolic < 80",
  "references.bp.high": "Systolic ≥ 130 or diastolic ≥ 80",

  "insights.heading": "Insights",
  "insight.empty":
    "Add your first measurement to see personalized insights.",
  "insight.range.fasting": "fasting",
  "insight.range.postmeal": "post-meal",
  "insight.glucose.normal":
    "Your latest glucose is within the normal {range} range.",
  "insight.glucose.prediabetes":
    "Your latest glucose is in the prediabetes range — worth keeping an eye on.",
  "insight.glucose.diabetes":
    "Your latest glucose reading is high (diabetes range).",
  "insight.glucose.low": "Your latest glucose reading is low.",
  "insight.uric.normal": "Your uric acid is within the normal range.",
  "insight.uric.nearUpper":
    "Your uric acid is still normal but close to the upper range.",
  "insight.uric.low": "Your uric acid is on the low side of normal.",
  "insight.uric.high": "Your uric acid is above the normal range.",
  "insight.chol.good": "Your cholesterol looks good.",
  "insight.chol.borderline": "Your cholesterol is borderline high.",
  "insight.chol.high": "Your cholesterol is high.",
  "insight.bp.normal": "Your blood pressure is in the normal range.",
  "insight.bp.elevated": "Your blood pressure is slightly elevated.",
  "insight.bp.high": "Your blood pressure is high.",

  "settings.language": "Language",
  "settings.theme.toDark": "Switch to dark mode",
  "settings.theme.toLight": "Switch to light mode",

  "settings.title": "Settings",
  "settings.subtitle": "Sync and back up your data.",
  "settings.gearAria": "Settings",

  "sync.title": "Google Drive sync",
  "sync.subtitle":
    "Save & restore backups via your private app folder in Google Drive.",
  "sync.notConfigured":
    "Google Drive sync isn't configured. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable it.",
  "sync.connect": "Connect",
  "sync.disconnect": "Disconnect",
  "sync.save": "Save to Drive",
  "sync.restore": "Restore from Drive",
  "sync.lastSaved": "Last saved: {date}",
  "sync.connectedNoFile": "Connected — no backup in Drive yet.",
  "sync.connectedFound": "Connected — backup found in Drive.",
  "sync.connectedNone": "Connected — no existing backup found.",
  "sync.saved": "Backup saved to Google Drive.",
  "sync.sessionExpired": "Session expired — please reconnect and try again.",
  "sync.saveFailed": "Save failed: {msg}",
  "sync.downloadFailed": "Download failed: {msg}",
  "sync.invalidFile": "That file is not a valid HealthLens backup.",

  "backup.exportTitle": "Export backup",
  "backup.exportSubtitle": "Download a .json file with all your measurements.",
  "backup.exportButton": "Download backup",
  "backup.importTitle": "Restore from file",
  "backup.importSubtitle": "Select a previously exported HealthLens backup.",
  "backup.dropzone": "Tap to choose a .json backup file",
  "backup.invalid": "Invalid backup file. Make sure it's a HealthLens backup.",
  "backup.parseError": "Could not read the file. Make sure it's valid JSON.",
  "backup.contents": "Backup contents",
  "backup.records": "measurements",
  "backup.warning":
    "Replace wipes current data and restores from this backup. Merge adds new records without touching existing ones.",
  "backup.merge": "Merge",
  "backup.replace": "Replace all",
  "backup.cancel": "Cancel",
  "backup.mergedMsg": "Backup merged with your data.",
  "backup.replacedMsg": "All data replaced from backup.",
};

const id: Dict = {
  "app.tagline": "Lihat kesehatan Anda dengan jelas.",

  "nav.dashboard": "Dasbor",
  "nav.add": "Tambah",
  "nav.history": "Riwayat",
  "nav.references": "Referensi",

  "action.add": "Tambah",
  "action.save": "Simpan",
  "action.cancel": "Batal",
  "action.addMeasurement": "Tambah pengukuran",
  "action.saveMeasurement": "Simpan pengukuran",

  "disclaimer":
    "HealthLens hanya untuk pemantauan dan tidak menggantikan nasihat medis.",

  "type.glucose": "Gula Darah",
  "type.uric_acid": "Asam Urat",
  "type.cholesterol": "Kolesterol Total",
  "type.weight": "Berat Badan",
  "type.blood_pressure": "Tekanan Darah",

  "typeShort.glucose": "Glukosa",
  "typeShort.uric_acid": "Asam Urat",
  "typeShort.cholesterol": "Kolesterol",
  "typeShort.weight": "Berat",
  "typeShort.blood_pressure": "Tekanan Darah",

  "context.general": "Umum",
  "context.fasting": "Puasa / Sebelum makan",
  "context.after_meal": "2 jam setelah makan",

  "status.normal": "Normal",
  "status.prediabetes": "Pradiabetes",
  "status.diabetes": "Rentang diabetes",
  "status.low": "Rendah",
  "status.high": "Tinggi",
  "status.good": "Baik",
  "status.borderline_high": "Batas tinggi",
  "status.elevated": "Meningkat",
  "status.recorded": "Tercatat",

  "summary.noData": "Belum ada data",
  "card.headroom": "{gap} {unit} di bawah batas atas normal ({limit})",
  "card.normalRange": "Normal: {range}",

  "add.title": "Tambah pengukuran",
  "add.subtitle": "Catat pembacaan kesehatan baru.",
  "add.field.type": "Jenis pengukuran",
  "add.field.datetime": "Tanggal & waktu",
  "add.field.value": "Nilai",
  "add.field.systolic": "Sistolik",
  "add.field.diastolic": "Diastolik",
  "add.field.unit": "Satuan",
  "add.field.context": "Konteks",
  "add.field.notes": "Catatan",
  "add.field.optional": "(opsional)",
  "add.notesPlaceholder": "Hal yang perlu diingat tentang pembacaan ini…",
  "add.error.datetime": "Tanggal & waktu wajib diisi.",
  "add.error.number": "Masukkan angka yang valid.",
  "add.error.positive": "Nilai harus lebih besar dari nol.",

  "history.title": "Riwayat",
  "history.subtitle": "Semua pengukuran Anda, terbaru lebih dulu.",
  "history.filter.all": "Semua",
  "history.deleteAria": "Hapus catatan",
  "history.emptyAll.title": "Belum ada pengukuran",
  "history.emptyAll.subtitle":
    "Tambahkan pembacaan pertama Anda untuk mulai memantau.",
  "history.emptyFiltered.title": "Tidak ada pengukuran jenis ini",
  "history.emptyFiltered.subtitle":
    "Coba filter lain atau tambahkan pembacaan baru.",

  "references.title": "Rentang referensi",
  "references.subtitle":
    "Rentang default yang digunakan HealthLens untuk memberi kode warna pada pembacaan Anda.",
  "references.glucose.fasting": "Puasa / sebelum makan",
  "references.glucose.postmeal": "2 jam setelah makan",
  "references.uric.subtitle": "Rentang pria digunakan sebagai default",
  "references.row.maleNormal": "Normal pria",
  "references.row.femaleNormal": "Normal wanita",
  "references.row.trackingOnly": "Hanya pemantauan",
  "references.row.trackingOnlyRange": "Tidak ada rentang status",
  "references.bp.normal": "Sistolik < 120 dan diastolik < 80",
  "references.bp.elevated": "Sistolik 120–129 dan diastolik < 80",
  "references.bp.high": "Sistolik ≥ 130 atau diastolik ≥ 80",

  "insights.heading": "Wawasan",
  "insight.empty":
    "Tambahkan pengukuran pertama Anda untuk melihat wawasan yang dipersonalisasi.",
  "insight.range.fasting": "puasa",
  "insight.range.postmeal": "setelah makan",
  "insight.glucose.normal":
    "Glukosa terbaru Anda berada dalam rentang {range} yang normal.",
  "insight.glucose.prediabetes":
    "Glukosa terbaru Anda berada di rentang pradiabetes — perlu diperhatikan.",
  "insight.glucose.diabetes":
    "Pembacaan glukosa terbaru Anda tinggi (rentang diabetes).",
  "insight.glucose.low": "Pembacaan glukosa terbaru Anda rendah.",
  "insight.uric.normal": "Asam urat Anda berada dalam rentang normal.",
  "insight.uric.nearUpper":
    "Asam urat Anda masih normal tetapi mendekati batas atas.",
  "insight.uric.low": "Asam urat Anda berada di sisi bawah normal.",
  "insight.uric.high": "Asam urat Anda di atas rentang normal.",
  "insight.chol.good": "Kolesterol Anda terlihat baik.",
  "insight.chol.borderline": "Kolesterol Anda mendekati batas tinggi.",
  "insight.chol.high": "Kolesterol Anda tinggi.",
  "insight.bp.normal": "Tekanan darah Anda berada dalam rentang normal.",
  "insight.bp.elevated": "Tekanan darah Anda sedikit meningkat.",
  "insight.bp.high": "Tekanan darah Anda tinggi.",

  "settings.language": "Bahasa",
  "settings.theme.toDark": "Beralih ke mode gelap",
  "settings.theme.toLight": "Beralih ke mode terang",

  "settings.title": "Pengaturan",
  "settings.subtitle": "Sinkronkan dan cadangkan data Anda.",
  "settings.gearAria": "Pengaturan",

  "sync.title": "Sinkronisasi Google Drive",
  "sync.subtitle":
    "Simpan & pulihkan cadangan melalui folder aplikasi pribadi Anda di Google Drive.",
  "sync.notConfigured":
    "Sinkronisasi Google Drive belum dikonfigurasi. Tambahkan NEXT_PUBLIC_GOOGLE_CLIENT_ID untuk mengaktifkannya.",
  "sync.connect": "Hubungkan",
  "sync.disconnect": "Putuskan",
  "sync.save": "Simpan ke Drive",
  "sync.restore": "Pulihkan dari Drive",
  "sync.lastSaved": "Terakhir disimpan: {date}",
  "sync.connectedNoFile": "Terhubung — belum ada cadangan di Drive.",
  "sync.connectedFound": "Terhubung — cadangan ditemukan di Drive.",
  "sync.connectedNone": "Terhubung — tidak ada cadangan yang ada.",
  "sync.saved": "Cadangan disimpan ke Google Drive.",
  "sync.sessionExpired": "Sesi berakhir — silakan hubungkan kembali dan coba lagi.",
  "sync.saveFailed": "Gagal menyimpan: {msg}",
  "sync.downloadFailed": "Gagal mengunduh: {msg}",
  "sync.invalidFile": "File tersebut bukan cadangan HealthLens yang valid.",

  "backup.exportTitle": "Ekspor cadangan",
  "backup.exportSubtitle": "Unduh file .json berisi semua pengukuran Anda.",
  "backup.exportButton": "Unduh cadangan",
  "backup.importTitle": "Pulihkan dari file",
  "backup.importSubtitle": "Pilih file cadangan HealthLens yang pernah diekspor.",
  "backup.dropzone": "Ketuk untuk memilih file cadangan .json",
  "backup.invalid": "File cadangan tidak valid. Pastikan itu cadangan HealthLens.",
  "backup.parseError": "Tidak dapat membaca file. Pastikan JSON valid.",
  "backup.contents": "Isi cadangan",
  "backup.records": "pengukuran",
  "backup.warning":
    "Ganti menghapus data saat ini dan memulihkan dari cadangan ini. Gabung menambahkan catatan baru tanpa mengubah yang ada.",
  "backup.merge": "Gabung",
  "backup.replace": "Ganti semua",
  "backup.cancel": "Batal",
  "backup.mergedMsg": "Cadangan digabungkan dengan data Anda.",
  "backup.replacedMsg": "Semua data diganti dari cadangan.",
};

export const dictionaries: Record<Lang, Dict> = { en, id };

export type Translator = (
  key: string,
  params?: Record<string, string | number>,
) => string;

export function translate(
  lang: Lang,
  key: string,
  params?: Record<string, string | number>,
): string {
  const dict = dictionaries[lang];
  let text = dict[key] ?? dictionaries.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return text;
}
