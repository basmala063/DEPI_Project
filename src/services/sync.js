import { subscribeClinicStore, writeClinicStore, readClinicStore } from "./clinicStore";

export const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "");let last = "";
const auth = () => { try { return JSON.parse(localStorage.getItem("mediqueue_auth")) || {}; } catch { return {}; } };
const strip = (s) => JSON.stringify({ ...s, updatedAt: 0 });

export async function api(method, path, body) {
  const { token } = auth();
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || "حصل خطأ، حاول تاني");
  return data;
}

export async function pull() {
  try {
    const data = await api("GET", "/api/store");
    if (!data || strip(data) === strip(readClinicStore())) return;
    last = strip(data);
    writeClinicStore(data);
  } catch { /* السيرفر مش متاح */ }
}

// الموظفين بس هم اللي تعديلاتهم بتتبعت للسيرفر
async function push(data) {
  const role = auth().user?.role;
  if (!role || role === "patient" || strip(data) === last) return;
  last = strip(data);
  await api("PUT", "/api/store", data).catch(() => { last = ""; });
}

export async function startSync() {
  
  await pull();
  subscribeClinicStore(push);
  setInterval(pull, 5000);
}
