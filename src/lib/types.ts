export type ItemType = "file" | "text" | "yesno" | "date";
export type ItemStatus = "pending" | "submitted" | "approved" | "rejected";
export type Lang = "en" | "ms" | "zh";

export interface TemplateItem {
  id: string;
  label: string;
  type: ItemType;
  help: string;
  required: boolean;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  items: TemplateItem[];
}

export interface Client {
  id: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
}

export interface FileMeta {
  id: string;
  name: string;
  size: number;
  mime: string;
  uploadedAt: string;
  /** Seeded demo files have no stored bytes; a placeholder is generated on download. */
  demo?: boolean;
}

export interface RequestItem {
  id: string;
  label: string;
  type: ItemType;
  help: string;
  required: boolean;
  status: ItemStatus;
  value?: string;
  files: FileMeta[];
  rejectReason?: string;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: "firm" | "client" | "system";
  text: string;
}

export interface DocRequest {
  id: string;
  token: string;
  clientId: string;
  templateId: string;
  title: string;
  dueDate: string;
  createdAt: string;
  lang: Lang;
  items: RequestItem[];
  events: AuditEvent[];
  remindersSent: number;
}

export interface Settings {
  firmName: string;
  staffName: string;
  reminderDays: number[];
  channels: { email: boolean; whatsapp: boolean };
}
