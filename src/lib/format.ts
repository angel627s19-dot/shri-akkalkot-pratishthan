export function formatINRFromPaise(paise: number): string {
  const rupees = Math.round(paise / 100);
  return `₹ ${rupees.toLocaleString("en-IN")}`;
}

export function formatINR(rupees: number): string {
  return `₹ ${Math.round(rupees).toLocaleString("en-IN")}`;
}

export function formatDateShort(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const datePart = d.toLocaleDateString("en-IN", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${datePart} • ${timePart}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const DONATION_CATEGORY_LABELS: Record<string, string> = {
  MANDIR_SEVA: "Mandir Seva",
  ANNADAN_SEVA: "Annadan Seva (Mahaprasad)",
  POOJA_SEVA: "Pooja & Abhishek Seva",
  GENERAL_FUND: "General Math Nidhi",
  UTSAV_NIDHI: "Utsav & Palkhi Nidhi",
};

export const GALLERY_CATEGORY_LABELS: Record<string, string> = {
  ALL: "All",
  MANDIR_DARSHAN: "Mandir Darshan",
  UTSAV_EVENTS: "Utsav & Events",
  AARTI_POOJA: "Aarti & Pooja",
  SEVABHAV: "Sevabhav",
  MATH_ACTIVITIES: "Math Activities",
  SPECIAL_MOMENTS: "Special Moments",
};

export const INITIATIVE_LABELS: Record<string, string> = {
  ANNADAN_SEVA: "Annadan Seva",
  TEMPLE_SEVA: "Temple Seva",
  BLOOD_DONATION: "Blood Donation",
  EDUCATION_SUPPORT: "Education Support",
  EVENT_SUPPORT: "Event & Palkhi Seva",
};
