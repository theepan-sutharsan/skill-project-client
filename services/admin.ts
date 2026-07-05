import apiClient from "@/lib/api-client";

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

async function downloadAdminExport(path: string, filename: string) {
  const { data } = await apiClient.get<Blob>(path, {
    responseType: "blob",
  });

  if (data.type === "application/json") {
    const text = await data.text();
    const error = JSON.parse(text) as { error?: string };
    throw { response: { data: error } };
  }

  downloadBlob(data, filename);
}

export async function exportMembersCsv() {
  await downloadAdminExport("/api/admin/export/members.csv", "members.csv");
}

export async function exportMembersPdf() {
  await downloadAdminExport("/api/admin/export/members.pdf", "members.pdf");
}

export async function exportSkillsCsv() {
  await downloadAdminExport("/api/admin/export/skills.csv", "skills.csv");
}

export async function exportSkillsPdf() {
  await downloadAdminExport("/api/admin/export/skills.pdf", "skills.pdf");
}

export interface ImportResult {
  message: string;
  created: number;
  updated: number;
  skipped: number;
  errors: string[];
}

export async function importMembersCsv(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post<ImportResult>("/api/admin/import/members", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function importSkillsCsv(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post<ImportResult>("/api/admin/import/skills", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}
