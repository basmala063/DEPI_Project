const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "اكتب البريد الإلكتروني";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "البريد الإلكتروني مش مكتوب صح";
  if (!password) errors.password = "اكتب كلمة المرور";
  return errors;
}

export function validateRegister({ fullName, email, password, confirmPassword }) {
  const errors = {};
  if (fullName.trim().split(/\s+/).filter(Boolean).length < 2) errors.fullName = "اكتب اسمك الأول والأخير على الأقل";
  if (!email.trim()) errors.email = "اكتب البريد الإلكتروني";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "البريد الإلكتروني مش مكتوب صح";
  if (password.length < 8) errors.password = "كلمة المرور لازم تكون 8 حروف على الأقل";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = "كلمة المرور لازم فيها حروف وأرقام";
  if (confirmPassword !== password) errors.confirmPassword = "كلمتين المرور مش متطابقتين";
  return errors;
}

export function validateEmailOnly({ email }) {
  const errors = {};
  if (!email.trim()) errors.email = "اكتب البريد الإلكتروني";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "البريد الإلكتروني مش مكتوب صح";
  return errors;
}

export function validateNewPassword({ password, confirmPassword }) {
  const errors = {};
  if (password.length < 8) errors.password = "كلمة المرور لازم تكون 8 حروف على الأقل";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = "كلمة المرور لازم فيها حروف وأرقام";
  if (confirmPassword !== password) errors.confirmPassword = "كلمتين المرور مش متطابقتين";
  return errors;
}
