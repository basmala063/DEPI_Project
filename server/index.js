/* global process */
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { randomInt } from "node:crypto";
import { mockUsers } from "../src/data/mockUsers.js";
import * as seed from "../src/data/mockClinicData.js";
import {
    addBooking,
    removeBooking,
    addReview,
} from "../src/services/bookingRules.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const User =
    mongoose.models.User ||
    mongoose.model(
        "User",
        new mongoose.Schema({
            id: Number,
            fullName: String,
            email: { type: String, unique: true, lowercase: true },
            password: String,
            role: String,
            resetHash: String,
            resetExpires: Number,
            resetTries: Number,
        })
    );

const Store =
    mongoose.models.Store ||
    mongoose.model(
        "Store",
        new mongoose.Schema(
            { _id: String, data: Object },
            { minimize: false }
        )
    );

let databasePromise;

async function initializeDatabase() {
    const { MONGODB_URI, JWT_SECRET, STAFF_PASSWORD } = process.env;

    if (!MONGODB_URI || !JWT_SECRET) {
        throw new Error("Missing MONGODB_URI or JWT_SECRET");
    }

    if (!databasePromise) {
        databasePromise = (async () => {
            await mongoose.connect(MONGODB_URI);

            for (const u of mockUsers) {
                try {
                    const exists = await User.findOne({
                        email: String(u.email).trim().toLowerCase(),
                    });

                    if (exists) continue;

                    const password =
                        u.role !== "patient" && STAFF_PASSWORD
                            ? STAFF_PASSWORD
                            : u.password;

                    await User.create({
                        ...u,
                        password: await bcrypt.hash(String(password), 10),
                    });
                } catch (error) {
                    if (error.code !== 11000) throw error;
                }
            }

            await Store.updateOne(
                { _id: "clinic" },
                {
                    $setOnInsert: {
                        data: {
                            activeDoctorId: 1,
                            doctors: seed.INITIAL_DOCTORS,
                            specialties: seed.INITIAL_SPECIALTIES,
                            queues: seed.INITIAL_QUEUES,
                            appointments: seed.INITIAL_APPOINTMENTS,
                            users: seed.INITIAL_ADMIN_USERS,
                            bookings: [],
                            reviews: [],
                            updatedAt: Date.now(),
                        },
                    },
                },
                { upsert: true }
            );
        })().catch((error) => {
            databasePromise = null;
            throw error;
        });
    }

    await databasePromise;
}

const load = async () => {
    const store = await Store.findById("clinic").lean();
    if (!store) throw new Error("Clinic data not found");
    return store.data;
};

const save = (data) =>
    Store.updateOne(
        { _id: "clinic" },
        { data: { ...data, updatedAt: Date.now() } }
    );

const byEmail = (email) =>
    User.findOne({
        email: String(email || "").trim().toLowerCase(),
    });

const fail = (res, code, message) =>
    res.status(code).json({ message });

const route = (handler) => (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);

// Connect to MongoDB and verify the user's token before handling requests.
app.use(async (req, res, next) => {
    try {
        await initializeDatabase();

        const { JWT_SECRET } = process.env;

        try {
            req.user = jwt.verify(
                (req.headers.authorization || "").slice(7),
                JWT_SECRET
            );
        } catch {
            req.user = null;
        }

        next();
    } catch (error) {
        console.error("Database initialization error:", error.message);
        res.status(500).json({ message: "Database connection failed" });
    }
});

const allow = (...roles) => (req, res, next) =>
    !req.user
        ? fail(res, 401, "سجل دخول الأول")
        : roles.includes(req.user.role)
            ? next()
            : fail(res, 403, "مش مسموح");

const session = (u) => {
    const user = {
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
    };

    return {
        user,
        token: jwt.sign(user, process.env.JWT_SECRET, {
            expiresIn: "1d",
        }),
    };
};

// Register
app.post(
    "/api/auth/register",
    route(async (req, res) => {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || String(password).length < 8) {
            return fail(res, 400, "البيانات ناقصة");
        }

        if (await byEmail(email)) {
            return fail(res, 409, "البريد ده مسجل قبل كده");
        }

        const u = await User.create({
            id: Date.now(),
            fullName,
            email,
            password: await bcrypt.hash(String(password), 10),
            role: "patient",
        });

        res.status(201).json(session(u));
    })
);

// Login
app.post(
    "/api/auth/login",
    route(async (req, res) => {
        const u = await byEmail(req.body.email);

        if (
            !u ||
            !(await bcrypt.compare(String(req.body.password), u.password))
        ) {
            return fail(res, 401, "البريد أو كلمة المرور غلط");
        }

        res.json(session(u));
    })
);

// Forgot password
app.post(
    "/api/auth/forgot-password",
    route(async (req, res) => {
        const u = await byEmail(req.body.email);

        if (u) {
            const code = String(randomInt(100000, 1000000));

            Object.assign(u, {
                resetHash: await bcrypt.hash(code, 10),
                resetExpires: Date.now() + 15 * 60000,
                resetTries: 0,
            });

            await u.save();

            const { SMTP_USER, SMTP_PASS } = process.env;

            if (SMTP_USER && SMTP_PASS) {
                const mail = nodemailer.createTransport({
                    service: "gmail",
                    auth: {
                        user: SMTP_USER,
                        pass: SMTP_PASS,
                    },
                });

                await mail.sendMail({
                    from: SMTP_USER,
                    to: u.email,
                    subject: "MediQueue",
                    text: `كود استعادة كلمة المرور: ${code}`,
                });
            } else {
                console.error("SMTP is not configured");
            }
        }

        res.json({ ok: true });
    })
);

// Reset password
app.post(
    "/api/auth/reset-password",
    route(async (req, res) => {
        const { email, code, password } = req.body;
        const u = await byEmail(email);

        if (
            !u?.resetHash ||
            u.resetExpires < Date.now() ||
            u.resetTries >= 5
        ) {
            return fail(res, 400, "الكود غلط أو انتهى");
        }

        if (!(await bcrypt.compare(String(code), u.resetHash))) {
            await User.updateOne(
                { _id: u._id },
                { $inc: { resetTries: 1 } }
            );

            return fail(res, 400, "الكود غلط أو انتهى");
        }

        if (String(password).length < 8) {
            return fail(res, 400, "كلمة المرور قصيرة");
        }

        Object.assign(u, {
            password: await bcrypt.hash(String(password), 10),
            resetHash: undefined,
            resetExpires: undefined,
            resetTries: 0,
        });

        await u.save();
        res.json({ ok: true });
    })
);

// Get clinic data
app.get(
    "/api/store",
    route(async (req, res) => {
        const data = await load();
        const role = req.user?.role;

        if (role === "admin") {
            return res.json(data);
        }

        data.users = [];

        if (role === "receptionist" || role === "doctor") {
            return res.json(data);
        }

        const mine = (list) =>
            (list || []).filter(
                (item) => item.patientId === req.user?.id
            );

        for (const q of Object.values(data.queues)) {
            q.waitingPatients = q.waitingPatients.map((p) => ({
                ...p,
                patientName: "مريض",
                phone: "",
            }));
        }

        res.json({
            ...data,
            appointments: [],
            bookings: mine(data.bookings),
            reviews: mine(data.reviews),
        });
    })
);

// Update clinic data
app.put(
    "/api/store",
    allow("admin", "receptionist", "doctor"),
    route(async (req, res) => {
        const old = await load();

        const next = {
            ...req.body,
            bookings: old.bookings,
            reviews: old.reviews,
        };

        if (req.user.role !== "admin") {
            Object.assign(next, {
                users: old.users,
                doctors: old.doctors,
                specialties: old.specialties,
            });
        }

        // نسخة قديمة عند الموظف ماتمسحش حجز اتعمل بعدها
        for (const booking of old.bookings || []) {
            if (booking.status) continue;
            const has = (p) => p.id === booking.id;
            const entry = old.queues[booking.doctorId]?.waitingPatients.find(has);
            const queue = next.queues?.[booking.doctorId];
            if (entry && queue && !queue.waitingPatients.some(has)) {
                queue.waitingPatients.push(entry);
                queue.lastNumber = Math.max(queue.lastNumber || 0, entry.queueNumber);
            }
        }

        await save(next);
        res.json({ ok: true });
    })
);

// Patient actions
const patient = (action) =>
    route(async (req, res) => {
        try {
            const data = await load();
            await save(action(data, req));
            res.json({ ok: true });
        } catch (error) {
            fail(res, 400, error.message);
        }
    });

app.post(
    "/api/bookings",
    allow("patient"),
    patient((s, r) =>
        addBooking(
            s,
            r.user,
            Number(r.body.doctorId),
            String(r.body.time)
        )
    )
);

app.delete(
    "/api/bookings/:id",
    allow("patient"),
    patient((s, r) =>
        removeBooking(s, r.user.id, r.params.id)
    )
);

app.post(
    "/api/reviews",
    allow("patient"),
    patient((s, r) =>
        addReview(s, r.user.id, r.body)
    )
);

// Not found
app.use((req, res) => {
    res.status(404).json({ message: "API route not found" });
});

// Error handler
app.use((error, req, res, next) => {
    console.error("API error:", error);
    if (res.headersSent) return next(error);
    res.status(500).json({ message: "Internal server error" });
});

export default app;

