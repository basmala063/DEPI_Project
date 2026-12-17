// src/services/authService.js
// الإعدادات من ملف .env (مش بيترفع على GitHub). شوف .env.example
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'; // خليها false لما الـ Backend يجهز
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// كل دور يروح فين بعد الدخول (اتفقوا على المسارات دي في router.jsx)
export const ROLE_HOME = {
  patient: '/my-booking',
  receptionist: '/reception',
  doctor: '/reception',
  admin: '/admin',
};

const MOCK_USERS = [
  { id: 1, fullName: 'مريض تجريبي', email: 'patient@mediqueue.com', password: '12345678', role: 'patient' },
  { id: 2, fullName: 'سكرتارية العيادة', email: 'reception@mediqueue.com', password: '12345678', role: 'receptionist' },
  { id: 3, fullName: 'د. تجريبي', email: 'doctor@mediqueue.com', password: '12345678', role: 'doctor' },
  { id: 4, fullName: 'مدير النظام', email: 'admin@mediqueue.com', password: '12345678', role: 'admin' },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const withoutPassword = ({ password, ...user }) => user;

function readJSON(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
const getUsers = () => readJSON('mq_users') || MOCK_USERS;

async function callApi(path, body) {
  let res;
  try {
    res = await fetch(API_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('مش قادرين نوصل للسيرفر، اتأكد من النت وجرّب تاني');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'حصلت مشكلة، جرّب تاني');
  return data; // { user: {id, fullName, email, role}, token }
}

export async function loginRequest({ email, password }) {
  if (!USE_MOCK) return callApi('/api/auth/login', { email, password });
  await wait(400);
  const u = getUsers().find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
  if (!u) throw new Error('البريد الإلكتروني أو كلمة المرور غلط');
  return { user: withoutPassword(u), token: 'mock-token-' + u.id };
}

export async function registerRequest({ fullName, email, password }) {
  // الدور مش بيتبعت: الـ Backend هو اللي يحدد إنه patient
  if (!USE_MOCK) return callApi('/api/auth/register', { fullName, email, password });
  await wait(400);
  const users = getUsers();
  if (users.some((x) => x.email.toLowerCase() === email.toLowerCase()))
    throw new Error('البريد ده مسجّل قبل كده، جرّب تدخل بيه');
  const u = { id: Date.now(), fullName, email, password, role: 'patient' };
  localStorage.setItem('mq_users', JSON.stringify([...users, u]));
  return { user: withoutPassword(u), token: 'mock-token-' + u.id };
}

export const getSession = () => readJSON('mq_session');
export const saveSession = (data) => localStorage.setItem('mq_session', JSON.stringify(data));
export const clearSession = () => localStorage.removeItem('mq_session');
