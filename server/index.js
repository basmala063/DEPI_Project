import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";
import { mockUsers } from "../src/data/mockUsers.js";
import * as seed from "../src/data/mockClinicData.js";
import { addBooking, removeBooking, addReview } from "../src/services/bookingRules.js";

const { MONGODB_URI, JWT_SECRET, PORT = 5000, STAFF_PASSWORD, SMTP_USER, SMTP_PASS } = process.env;
if (!MONGODB_URI || !JWT_SECRET) throw new Error("اكتب MONGODB_URI و JWT_SECRET");

const User = mongoose.model("User", new mongoose.Schema({
  id: Number, fullName: String, email: { type: String, unique: true, lowercase: true },
  password: String, role: String, resetHash: String, resetExpires: Number, resetTries: Number,
}));
const Store = mongoose.model("Store", new mongoose.Schema({ _id: String, data: Object }, { minimize: false }));
const load = async () => (await Store.findById("clinic").lean()).data;
const save = (data) => Store.updateOne({ _id: "clinic" }, { data: { ...data, updatedAt: Date.now() } });
const mail = SMTP_USER && nodemailer.createTransport({ service: "gmail", auth: { user: SMTP_USER, pass: SMTP_PASS } });
const byEmail = (e) => User.findOne({ email: String(e || "").trim().toLowerCase() });
const fail = (res, code, message) => res.status(code).json({ message });

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || "").slice(7), JWT_SECRET); } catch { /* زائر */ }
  next();
});
const allow = (...roles) => (req, res, next) =>
  !req.user ? fail(res, 401, "سجل دخول الأول") : roles.includes(req.user.role) ? next() : fail(res, 403, "مش مسموح");

const session = (u) => {
  const user = { id: u.id, fullName: u.fullName, email: u.email, role: u.role };
  return { user, token: jwt.sign(user, JWT_SECRET, { expiresIn: "1d" }) };
};

app.post("/api/auth/register", async (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || String(password).length < 8) return fail(res, 400, "البيانات ناقصة");
  if (await byEmail(email)) return fail(res, 409, "البريد ده مسجل قبل كده");
  const u = await User.create({ id: Date.now(), fullName, email, password: await bcrypt.hash(String(password), 10), role: "patient" });
  res.status(201).json(session(u));
});

app.post("/api/auth/login", async (req, res) => {
  const u = await byEmail(req.body.email);
  if (!u || !(await bcrypt.compare(String(req.body.password), u.password))) return fail(res, 401, "البريد أو كلمة المرور غلط");
  res.json(session(u));
});

app.post("/api/auth/forgot-password", async (req, res) => {
  const u = await byEmail(req.body.email);
  if (u) {
    const code = String(randomInt(100000, 1000000));
    Object.assign(u, { resetHash: await bcrypt.hash(code, 10), resetExpires: Date.now() + 15 * 60000, resetTries: 0 });
    await u.save();
    if (mail) await mail.sendMail({ from: SMTP_USER, to: u.email, subject: "MediQueue", text: `كود استعادة كلمة المرور: ${code}` }).catch(console.error);
    else console.log(`Reset code for ${u.email}: ${code}`);
  }
  res.json({ ok: true }); // نفس الرد سواء الإيميل موجود أو لا
});

app.post("/api/auth/reset-password", async (req, res) => {
  const { email, code, password } = req.body;
  const u = await byEmail(email);
  if (!u?.resetHash || u.resetExpires < Date.now() || u.resetTries >= 5) return fail(res, 400, "الكود غلط أو انتهى");
  if (!(await bcrypt.compare(String(code), u.resetHash))) {
    await User.updateOne({ _id: u._id }, { $inc: { resetTries: 1 } });
    return fail(res, 400, "الكود غلط أو انتهى");
  }
  if (String(password).length < 8) return fail(res, 400, "كلمة المرور قصيرة");
  Object.assign(u, { password: await bcrypt.hash(String(password), 10), resetHash: undefined });
  await u.save();
  res.json({ ok: true });
});

// الزوار والمرضى مايشوفوش أسماء وتليفونات غيرهم
app.get("/api/store", async (req, res) => {
  const data = await load();
  const role = req.user?.role;
  if (role === "admin") return res.json(data);
  data.users = [];
  if (role === "receptionist" || role === "doctor") return res.json(data);
  const mine = (list) => (list || []).filter((x) => x.patientId === req.user?.id);
  for (const q of Object.values(data.queues))
    q.waitingPatients = q.waitingPatients.map((p) => ({ ...p, patientName: "مريض", phone: "" }));
  res.json({ ...data, appointments: [], bookings: mine(data.bookings), reviews: mine(data.reviews) });
});

app.put("/api/store", allow("admin", "receptionist", "doctor"), async (req, res) => {
  const old = await load();
  const next = { ...req.body, bookings: old.bookings, reviews: old.reviews };
  if (req.user.role !== "admin")
    Object.assign(next, { users: old.users, doctors: old.doctors, specialties: old.specialties });
  await save(next);
  res.json({ ok: true });
});

const patient = (action) => async (req, res) => {
  try {
    const data = await load();
    await save(action(data, req));
    res.json({ ok: true });
  } catch (e) { fail(res, 400, e.message); }
};
app.post("/api/bookings", allow("patient"), patient((s, r) => addBooking(s, r.user, Number(r.body.doctorId), String(r.body.time))));
app.delete("/api/bookings/:id", allow("patient"), patient((s, r) => removeBooking(s, r.user.id, r.params.id)));
app.post("/api/reviews", allow("patient"), patient((s, r) => addReview(s, r.user.id, r.body)));

const dist = fileURLToPath(new URL("../dist", import.meta.url));
app.use(express.static(dist));
app.use((req, res) => res.sendFile("index.html", { root: dist }));

await mongoose.connect(MONGODB_URI);
for (const u of mockUsers) {
  if (await byEmail(u.email)) continue;
  const password = u.role !== "patient" && STAFF_PASSWORD ? STAFF_PASSWORD : u.password;
  await User.create({ ...u, password: await bcrypt.hash(password, 10) });
}
if (!(await Store.exists({ _id: "clinic" })))
  await Store.create({ _id: "clinic", data: {
    activeDoctorId: 1, doctors: seed.INITIAL_DOCTORS, specialties: seed.INITIAL_SPECIALTIES, queues: seed.INITIAL_QUEUES,
    appointments: seed.INITIAL_APPOINTMENTS, users: seed.INITIAL_ADMIN_USERS, bookings: [], reviews: [], updatedAt: Date.now(),
  } });
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
