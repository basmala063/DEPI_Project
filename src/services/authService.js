import { mockUsers } from "../data/mockUsers";

// لما الـ Backend يجهز: غيّر USE_MOCK إلى false وخلي الـ API_URL يشاور على السيرفر.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "");
const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

const safeUser = (user) => {
  const copy = { ...user };
  delete copy.password;
  return copy;
};

async function post(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "حصل خطأ، حاول تاني");
  return data; // { user, token }
}

// POST /api/auth/login
export async function loginRequest({ email, password }) {
  if (!USE_MOCK) return post("/api/auth/login", { email, password });
  await delay();
  const user = mockUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) throw new Error("البريد أو كلمة المرور غلط");
  return { user: safeUser(user), token: `mock-token-${user.id}` };
}

// POST /api/auth/register  (التسجيل العام دايمًا بيعمل مريض Patient)
export async function registerRequest({ fullName, email, password }) {
  if (!USE_MOCK) return post("/api/auth/register", { fullName, email, password });
  await delay();
  if (mockUsers.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
    throw new Error("البريد ده مسجل قبل كده، جرب تسجل دخول");
  const user = { id: Date.now(), fullName: fullName.trim(), email: email.trim(), password, role: "patient" };
  mockUsers.push(user);
  return { user: safeUser(user), token: `mock-token-${user.id}` };
}

// POST /api/auth/forgot-password
// في الحقيقي: السيرفر يبعت إيميل فيه لينك reset. دايماً يرجع نفس الرد سواء الإيميل موجود أو لا (أمان).
export async function forgotPasswordRequest({ email }) {
  if (!USE_MOCK) return post("/api/auth/forgot-password", { email });
  await delay();
  const exists = mockUsers.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  return { ok: true, exists }; // exists للتجربة فقط، السيرفر الحقيقي مايرجعهاش
}

// POST /api/auth/reset-password  (في الحقيقي بياخد token من لينك الإيميل بدل email)
export async function resetPasswordRequest({ email, password, code }) {
  if (!USE_MOCK) return post("/api/auth/reset-password", { email, password, code });
  await delay();
  const user = mockUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) throw new Error("الحساب مش موجود");
  user.password = password;
  return { ok: true };
}
