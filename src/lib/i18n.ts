import type { Lang } from "./types";

type Dict = Record<string, string>;

const en: Dict = {
  requestFrom: "Document request from",
  hello: "Hi {name}, please upload the items below for {company}.",
  due: "Due",
  progress: "{done} of {total} done",
  allDone: "All done. Thank you!",
  allDoneSub: "{firm} has everything it needs for now. We'll tell you if anything else is needed.",
  upload: "Upload files",
  dropHere: "Drag files here or",
  browse: "choose files",
  submit: "Submit",
  save: "Save answer",
  yes: "Yes",
  no: "No",
  optional: "Optional",
  statusPending: "To do",
  statusSubmitted: "Submitted",
  statusApproved: "Accepted",
  statusRejected: "Needs another look",
  fixThis: "Your accountant asked for a change:",
  typeAnswer: "Type your answer",
  secure: "Files are sent securely to {firm}. No account or password needed.",
  remove: "Remove",
  questions: "Questions? Reply to the reminder message or contact {firm}.",
};

const ms: Dict = {
  requestFrom: "Permintaan dokumen daripada",
  hello: "Hai {name}, sila muat naik item di bawah untuk {company}.",
  due: "Tarikh akhir",
  progress: "{done} daripada {total} selesai",
  allDone: "Semua selesai. Terima kasih!",
  allDoneSub: "{firm} telah menerima semua yang diperlukan buat masa ini. Kami akan maklumkan jika ada apa-apa lagi.",
  upload: "Muat naik fail",
  dropHere: "Seret fail ke sini atau",
  browse: "pilih fail",
  submit: "Hantar",
  save: "Simpan jawapan",
  yes: "Ya",
  no: "Tidak",
  optional: "Pilihan",
  statusPending: "Belum siap",
  statusSubmitted: "Dihantar",
  statusApproved: "Diterima",
  statusRejected: "Perlu dikemas kini",
  fixThis: "Akauntan anda meminta perubahan:",
  typeAnswer: "Taip jawapan anda",
  secure: "Fail dihantar dengan selamat kepada {firm}. Tiada akaun atau kata laluan diperlukan.",
  remove: "Buang",
  questions: "Ada soalan? Balas mesej peringatan atau hubungi {firm}.",
};

const zh: Dict = {
  requestFrom: "文件请求来自",
  hello: "{name}您好，请为 {company} 上传以下文件。",
  due: "截止日期",
  progress: "已完成 {done} / {total}",
  allDone: "全部完成，谢谢！",
  allDoneSub: "{firm} 已收到目前所需的全部资料。如有其他需要，我们会通知您。",
  upload: "上传文件",
  dropHere: "将文件拖到这里，或",
  browse: "选择文件",
  submit: "提交",
  save: "保存回答",
  yes: "是",
  no: "否",
  optional: "选填",
  statusPending: "待提交",
  statusSubmitted: "已提交",
  statusApproved: "已接受",
  statusRejected: "需要修改",
  fixThis: "您的会计师要求修改：",
  typeAnswer: "请输入您的回答",
  secure: "文件将安全发送给 {firm}，无需注册或密码。",
  remove: "移除",
  questions: "有疑问？请回复提醒消息或联系 {firm}。",
};

const dicts: Record<Lang, Dict> = { en, ms, zh };

export const langNames: Record<Lang, string> = { en: "English", ms: "Bahasa Melayu", zh: "中文" };

export function t(lang: Lang, key: string, vars: Record<string, string | number> = {}) {
  let s = dicts[lang][key] ?? en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
