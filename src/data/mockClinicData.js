// بيانات تجريبية موحدة للعيادات والطابور والإدارة (متوافقة مع دليل الفريق)
// الحقول المتفق عليها:
// User: id, fullName, email, role
// Doctor: id, name, specialty, rating, consultationDuration
// Appointment: id, patientId, doctorId, date, time, status, queueNumber
// Queue: doctorId, currentNumber, waitingPatients, estimatedWaitMinutes

export const INITIAL_SPECIALTIES = [
  { id: "spec-1", name: "باطنة", description: "أمراض الجهاز الهضمي والباطنية العامة" },
  { id: "spec-2", name: "عيون", description: "فحص النظر وجراحة العيون" },
  { id: "spec-3", name: "قلب", description: "أمراض القلب والأوعية الدموية" },
  { id: "spec-4", name: "عظام", description: "جراحة العظام والمفاصل" },
  { id: "spec-5", name: "أطفال", description: "طب الأطفال وحديثي الولادة" },
  { id: "spec-6", name: "نساء", description: "أمراض النساء والتوليد" },
  { id: "spec-7", name: "جلدية", description: "الأمراض الجلدية والتجميل" },
  { id: "spec-8", name: "أسنان", description: "طب وجراحة الفم والأسنان" },
];

export const INITIAL_DOCTORS = [
  {
    id: 1,
    name: "أحمد علي",
    specialty: "باطنة",
    workDays: "سبت - خميس",
    consultationDuration: 20,
    rating: 4.8,
    clinicName: "عيادة النور التخصصية",
    availableToday: true,
  },
  {
    id: 2,
    name: "سارة محمود",
    specialty: "عيون",
    workDays: "أحد - أربعاء",
    consultationDuration: 15,
    rating: 4.7,
    clinicName: "عيادة النور التخصصية",
    availableToday: true,
  },
  {
    id: 3,
    name: "كريم سعيد",
    specialty: "قلب",
    workDays: "إثنين - خميس",
    consultationDuration: 30,
    rating: 4.9,
    clinicName: "عيادة النور التخصصية",
    availableToday: true,
  },
  {
    id: 4,
    name: "منى حسن",
    specialty: "باطنة",
    workDays: "سبت - ثلاثاء",
    consultationDuration: 20,
    rating: 4.6,
    clinicName: "عيادة الشفاء",
    availableToday: true,
  },
  {
    id: 5,
    name: "طارق حسن",
    specialty: "عظام",
    workDays: "أحد - خميس",
    consultationDuration: 25,
    rating: 4.5,
    clinicName: "عيادة الشفاء",
    availableToday: true,
  },
  {
    id: 6,
    name: "يوسف عادل",
    specialty: "أطفال",
    workDays: "يومياً ما عدا الجمعة",
    consultationDuration: 15,
    rating: 4.9,
    clinicName: "عيادة الرحمة",
    availableToday: true,
  },
  {
    id: 7,
    name: "آية محمود",
    specialty: "نساء",
    workDays: "سبت - أربعاء",
    consultationDuration: 25,
    rating: 4.7,
    clinicName: "عيادة الرحمة",
    availableToday: true,
  },
  {
    id: 8,
    name: "ريم حسن",
    specialty: "جلدية",
    workDays: "إثنين - خميس",
    consultationDuration: 15,
    rating: 4.6,
    clinicName: "عيادة الأمل",
    availableToday: false,
  },
  {
    id: 9,
    name: "عمر علي",
    specialty: "أسنان",
    workDays: "سبت - خميس",
    consultationDuration: 30,
    rating: 4.8,
    clinicName: "عيادة الأمل",
    availableToday: true,
  },
  {
    id: 10,
    name: "محمد طارق",
    specialty: "عيون",
    workDays: "ثلاثاء - خميس",
    consultationDuration: 20,
    rating: 4.5,
    clinicName: "عيادة النور التخصصية",
    availableToday: true,
  },
  {
    id: 11,
    name: "سلمى أحمد",
    specialty: "قلب",
    workDays: "سبت - إثنين",
    consultationDuration: 30,
    rating: 4.7,
    clinicName: "عيادة الشفاء",
    availableToday: false,
  },
  {
    id: 12,
    name: "مي أحمد",
    specialty: "أطفال",
    workDays: "أحد - أربعاء",
    consultationDuration: 20,
    rating: 4.8,
    clinicName: "عيادة الرحمة",
    availableToday: true,
  },
];

// قوائم انتظار مبدئية مطابقة لتصميم لوحة السكرتارية وشاشة الدور (أرقام 09 إلى 13)
export const INITIAL_QUEUES = {
  1: {
    doctorId: 1,
    clinicName: "عيادة النور التخصصية",
    currentNumber: 9,
    estimatedWaitMinutes: 25,
    waitingPatients: [
      { id: "q-109", queueNumber: 9, patientName: "محمد سامي عبد الله", phone: "01012345678", time: "04:40 م", status: "in-progress" },
      { id: "q-110", queueNumber: 10, patientName: "فاطمة إبراهيم حسن", phone: "01098765432", time: "05:00 م", status: "waiting" },
      { id: "q-111", queueNumber: 11, patientName: "خالد مصطفى علي", phone: "01122334455", time: "05:20 م", status: "waiting" },
      { id: "q-112", queueNumber: 12, patientName: "نورهان طارق عادل", phone: "01234567890", time: "05:40 م", status: "notified" },
      { id: "q-113", queueNumber: 13, patientName: "ياسين عمرو محمود", phone: "01555667788", time: "06:00 م", status: "waiting" },
    ],
  },
  2: {
    doctorId: 2,
    clinicName: "عيادة النور التخصصية",
    currentNumber: 4,
    estimatedWaitMinutes: 15,
    waitingPatients: [
      { id: "q-204", queueNumber: 4, patientName: "هدير أشرف محمد", phone: "01011223344", time: "04:30 م", status: "in-progress" },
      { id: "q-205", queueNumber: 5, patientName: "رامي جمال سعيد", phone: "01144556677", time: "04:45 م", status: "waiting" },
      { id: "q-206", queueNumber: 6, patientName: "مريم هاني فتحي", phone: "01277889900", time: "05:00 م", status: "notified" },
      { id: "q-207", queueNumber: 7, patientName: "زياد وليد سمير", phone: "01055443322", time: "05:15 م", status: "waiting" },
    ],
  },
  3: {
    doctorId: 3,
    clinicName: "عيادة النور التخصصية",
    currentNumber: 6,
    estimatedWaitMinutes: 30,
    waitingPatients: [
      { id: "q-306", queueNumber: 6, patientName: "سمير عادل حسني", phone: "01022334411", time: "05:00 م", status: "in-progress" },
      { id: "q-307", queueNumber: 7, patientName: "دعاء صلاح محمود", phone: "01199887766", time: "05:30 م", status: "waiting" },
      { id: "q-308", queueNumber: 8, patientName: "إيهاب نبيل فؤاد", phone: "01266554433", time: "06:00 م", status: "waiting" },
    ],
  },
};

const TODAY = new Date().toLocaleDateString("en-CA");

export const INITIAL_APPOINTMENTS = [
  { id: "apt-101", patientId: 1, patientName: "محمد سامي عبد الله", doctorId: 1, date: TODAY, time: "04:40 م", status: "in-progress", queueNumber: 9 },
  { id: "apt-102", patientId: 5, patientName: "فاطمة إبراهيم حسن", doctorId: 1, date: TODAY, time: "05:00 م", status: "confirmed", queueNumber: 10 },
  { id: "apt-103", patientId: 6, patientName: "خالد مصطفى علي", doctorId: 1, date: TODAY, time: "05:20 م", status: "confirmed", queueNumber: 11 },
  { id: "apt-104", patientId: 7, patientName: "نورهان طارق عادل", doctorId: 1, date: TODAY, time: "05:40 م", status: "confirmed", queueNumber: 12 },
  { id: "apt-105", patientId: 8, patientName: "ياسين عمرو محمود", doctorId: 1, date: TODAY, time: "06:00 م", status: "confirmed", queueNumber: 13 },
  { id: "apt-106", patientId: 9, patientName: "هدير أشرف محمد", doctorId: 2, date: TODAY, time: "04:30 م", status: "in-progress", queueNumber: 4 },
  { id: "apt-107", patientId: 10, patientName: "رامي جمال سعيد", doctorId: 2, date: TODAY, time: "04:45 م", status: "confirmed", queueNumber: 5 },
  { id: "apt-108", patientId: 11, patientName: "سمير عادل حسني", doctorId: 3, date: TODAY, time: "05:00 م", status: "in-progress", queueNumber: 6 },
  { id: "apt-109", patientId: 12, patientName: "دعاء صلاح محمود", doctorId: 3, date: TODAY, time: "05:30 م", status: "done", queueNumber: 5 },
  { id: "apt-110", patientId: 13, patientName: "عمر شريف خالد", doctorId: 6, date: TODAY, time: "03:00 م", status: "done", queueNumber: 3 },
  { id: "apt-111", patientId: 14, patientName: "سلمى وائل محمد", doctorId: 4, date: TODAY, time: "02:30 م", status: "cancelled", queueNumber: 2 },
];

// قاعدة الحجوزات اليومية الإجمالية للعرض في لوحة الإدارة (48 حجز اليوم)
export const BASE_TODAY_BOOKINGS_OFFSET = 37;

export const INITIAL_ADMIN_USERS = [
  { id: 1, fullName: "مريض تجريبي", email: "patient@mediqueue.com", role: "patient", status: "active" },
  { id: 2, fullName: "سلمى نبيل (السكرتارية)", email: "reception@mediqueue.com", role: "receptionist", status: "active" },
  { id: 3, fullName: "د. أحمد علي", email: "doctor@mediqueue.com", role: "doctor", status: "active" },
  { id: 4, fullName: "مدير النظام", email: "admin@mediqueue.com", role: "admin", status: "active" },
  { id: 5, fullName: "محمد سامي عبد الله", email: "m.samy@example.com", role: "patient", status: "active" },
  { id: 6, fullName: "د. سارة محمود", email: "sara.eye@mediqueue.com", role: "doctor", status: "active" },
  { id: 7, fullName: "أميرة عادل (السكرتارية)", email: "amira.rec@mediqueue.com", role: "receptionist", status: "active" },
];
