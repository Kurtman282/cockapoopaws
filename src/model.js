const STATUS = {
  available: { label: "Available", className: "status-available" },
  reserved: { label: "Reserved", className: "status-reserved" },
  sold: { label: "Sold", className: "status-sold" },
};

const COUNT_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];

export function safeFile(name) {
  const value = String(name ?? "").trim();
  if (!value || value === "." || value === "..") return "";
  if (value.includes("/") || value.includes("\\") || value.includes("..")) return "";
  if (/[\u0000-\u001f]/.test(value)) return "";
  return value;
}

export function safeFolder(id) {
  const value = String(id ?? "").trim();
  if (!/^[A-Za-z0-9-]+$/.test(value)) return "";
  return value;
}

export function safeFolderPath(folder) {
  const value = String(folder ?? "").trim().replace(/\\/g, "/");
  if (!value || value.startsWith("/") || value.endsWith("/")) return "";
  const parts = value.split("/");
  if (parts.length < 1 || parts.length > 4) return "";
  if (!parts.every((part) => safeFolder(part))) return "";
  return parts.join("/");
}

export function mediaUrl(folder, file) {
  const safeName = safeFile(file);
  const safeId = safeFolderPath(folder);
  if (!safeName || !safeId) return "";
  const folders = safeId.split("/").map((part) => encodeURIComponent(part)).join("/");
  return `/media/${folders}/${encodeURIComponent(safeName)}`;
}

export function isRealEmail(value) {
  const email = String(value ?? "").trim();
  if (!email || email.includes("[") || email.includes("]")) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isRealPhone(value) {
  const phone = String(value ?? "").trim();
  if (!phone || phone.includes("[") || phone.includes("]")) return false;
  return (phone.match(/\d/g) || []).length >= 7;
}

export function contactPhones(contact) {
  const raw = contact?.phones ?? contact?.phone;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list.map((phone) => String(phone ?? "").trim()).filter(Boolean);
}

export function phoneTelHref(value) {
  if (!isRealPhone(value)) return "";
  const digits = String(value).replace(/\D/g, "");
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `tel:+${digits}`;
  return `tel:+${digits}`;
}

export function formatPrice(value) {
  const amount = typeof value === "number" ? value : Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(amount)) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function parseHomeDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso ?? ""))) return null;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatHomeDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function statusInfo(status) {
  const raw = String(status ?? "").trim();
  const known = STATUS[raw.toLowerCase()];
  if (known) return known;
  return { label: raw || "Available", className: "status-unknown" };
}

export function sexInfo(sex) {
  const raw = String(sex ?? "").trim();
  const lower = raw.toLowerCase();
  if (lower === "girl" || lower === "female") return { label: "Girl", className: "sex-girl" };
  if (lower === "boy" || lower === "male") return { label: "Boy", className: "sex-boy" };
  return { label: raw || "Puppy", className: "sex-unknown" };
}

export function listNames(names) {
  const clean = names.map((name) => String(name ?? "").trim()).filter(Boolean);
  if (clean.length === 0) return "These puppies";
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
  return `${clean.slice(0, -1).join(", ")}, and ${clean[clean.length - 1]}`;
}

export function availabilitySentence(puppies) {
  const list = Array.isArray(puppies) ? puppies : [];
  if (list.length === 0) return "Puppies will be listed here once they are added.";
  if (list.length === 1) {
    const only = list[0];
    const name = String(only.name || "This puppy").trim();
    return `${name} is the puppy in this litter, marked ${statusInfo(only.status).label}.`;
  }
  const names = listNames(list.map((puppy) => puppy.name));
  const available = list.filter(
    (puppy) => String(puppy.status || "").trim().toLowerCase() === "available",
  ).length;
  const totalWord = COUNT_WORDS[list.length] || String(list.length);
  if (available === list.length) {
    return `${names} are the litter. All ${totalWord} are available.`;
  }
  if (available === 0) {
    return `${names} are the litter. None are marked available right now.`;
  }
  return `${names} are the litter. ${available} of ${list.length} still available.`;
}

export function countdownParts(target, now) {
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const total = Math.floor(diff / 1000);
  return {
    done: false,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function coatColors(id) {
  const coats = {
    Liv: ["#f2c2a0", "#e3a27e", "#fff6ee"],
    Farrah: ["#f4ead8", "#e4d3b8", "#fffdf8"],
    Raife: ["#6d7680", "#4e565e", "#f4f1ec"],
    River: ["#a36b52", "#7d4e3a", "#f8efe8"],
    Rami: ["#efd0ae", "#e2b48f", "#fff8f1"],
  };
  return coats[id] || ["#f0d2b8", "#e0b89a", "#fff8f2"];
}
