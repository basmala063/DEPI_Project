# Member 2 — Login & Register

## الملفات (انسخها جوه `src/` في المشروع)
- `features/auth/AuthPage.jsx` — صفحة واحدة بتشتغل Login أو Register (`mode`)
- `features/auth/validation.js` — فحص المدخلات
- `features/auth/ProtectedRoute.jsx` — حماية الصفحات حسب نوع المستخدم
- `features/auth/auth.css`
- `context/AuthContext.jsx` — `useAuth()` فيه user, role, login, register, logout
- `services/authService.js` — بيانات تجريبية دلوقتي، وبيتحول للـ API بتغيير `USE_MOCK`
- `features/auth/ForgotPasswordPage.jsx` — نسيت كلمة المرور (route: `/forgot-password`)
- `data/mockUsers.js`

## ربطها في الـ router
```jsx
import AuthPage from "../features/auth/AuthPage";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import { AuthProvider } from "../context/AuthContext";

// main.jsx أو App.jsx:  <AuthProvider><RouterProvider .../></AuthProvider>
<Route path="/login" element={<AuthPage mode="login" />} />
<Route path="/register" element={<AuthPage mode="register" />} />
<Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminPage/></ProtectedRoute>} />
```
المسارات في `ROLE_HOME` (جوه AuthContext): `/my-booking`, `/reception`, `/admin` — اتفقوا عليها مع Member 4 و5.

## حسابات تجريبية
| النوع | الإيميل | الباسورد |
|---|---|---|
| مريض | patient@mediqueue.com | Patient123 |
| سكرتارية | reception@mediqueue.com | Reception123 |
| دكتور | doctor@mediqueue.com | Doctor123 |
| إدارة | admin@mediqueue.com | Admin123 |

## الـ Backend
الـ `authService` بيرجع `{ user: {id, fullName, email, role}, token }` من:
`POST /api/auth/login` و `POST /api/auth/register`. (متغير البيئة `VITE_API_URL` — حطه في `.env` ومترفعوش `.env`.)

## الباكدچات المطلوبة
`npm i react-router-dom lucide-react`
