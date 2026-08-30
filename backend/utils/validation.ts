export function validateName(name: string): string | null {
  if (!name || typeof name !== "string") return "Name is required";
  const trimmed = name.trim();
  if (trimmed.length < 3) return "Name must be at least 3 characters long";
  if (trimmed.length > 60) return "Name must not exceed 60 characters";
  return null;
}

export function validateAddress(address: string): string | null {
  if (!address || typeof address !== "string") return "Address is required";
  const trimmed = address.trim();
  if (trimmed.length > 400) return "Address must not exceed 400 characters";
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email || typeof email !== "string") return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) return "Invalid email address format";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password || typeof password !== "string") return "Password is required";
  if (password.length < 8 || password.length > 16) {
    return "Password must be between 8 and 16 characters";
  }
  const hasUppercase = /[A-Z]/.test(password);
  if (!hasUppercase) {
    return "Password must contain at least one uppercase letter";
  }
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  if (!hasSpecialChar) {
    return "Password must contain at least one special character (!@#$%^&* etc.)";
  }
  return null;
}

export function validateUserData(data: {
  name?: string;
  email?: string;
  password?: string;
  address?: string;
}): string | null {
  if (data.name !== undefined) {
    const err = validateName(data.name);
    if (err) return err;
  }
  if (data.email !== undefined) {
    const err = validateEmail(data.email);
    if (err) return err;
  }
  if (data.password !== undefined) {
    const err = validatePassword(data.password);
    if (err) return err;
  }
  if (data.address !== undefined) {
    const err = validateAddress(data.address);
    if (err) return err;
  }
  return null;
}
