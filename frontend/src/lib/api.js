import axios from "axios";

// Empty means "same address as this page", which is how production runs.
const BACKEND_URL = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");
export const API_BASE = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

// The login lives in an HttpOnly cookie that scripts cannot read. Earlier versions
// also kept a copy in localStorage, so clear any that is left behind.
localStorage.removeItem("fw_token");

// Every request about an invitation says which one, because an account can have several.
export const forInvitation = (id) => ({ params: { invitation: id } });

export async function uploadFile(file, invitation) {
  const fd = new FormData();
  fd.append("file", file);
  const { data } = await api.post("/upload", fd, forInvitation(invitation));
  return `${BACKEND_URL}${data.url}`;
}

export function formatApiError(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}
