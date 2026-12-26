export const ROLES = {
  ADMIN: "ADMIN",
  TRAINER: "TRAINER",
  CLIENT: "CLIENT",
};

export const DEFAULT_ROUTE_BY_ROLE = {
  [ROLES.ADMIN]: "/users",
  [ROLES.TRAINER]: "/dashboard",
  [ROLES.CLIENT]: "/get-started",
};

/**
 * Single Source of Truth navigasi & izin akses per role.
 * Mapping diselaraskan dengan RBAC backend (web-be/routes/api.js):
 * - ADMIN   : manajemen user (/users), katalog latihan & makanan, pengaturan profil sendiri.
 * - TRAINER : manajemen klien, weekly plan, AI reviewer, nutrisi, progres, analitik, katalog, pengaturan.
 * - CLIENT  : diarahkan ke aplikasi mobile (/get-started); tidak mengakses portal dashboard web.
 */
export const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Ringkasan",
    icon: "LayoutDashboard",
    allowedRoles: [ROLES.TRAINER],
  },
  {
    href: "/clients",
    label: "Klien",
    icon: "Users",
    allowedRoles: [ROLES.TRAINER],
  },
  {
    href: "/users",
    label: "Pengguna",
    icon: "UserRound",
    allowedRoles: [ROLES.ADMIN],
  },
  {
    href: "/weekly-plans",
    label: "Weekly plans",
    icon: "CalendarRange",
    allowedRoles: [ROLES.ADMIN],
  },
  {
    href: "/weekly-reports",
    label: "Weekly reports",
    icon: "FileBarChart2",
    allowedRoles: [ROLES.ADMIN],
  },
  {
    href: "/nutrition-plans",
    label: "Nutrisi dan makro",
    icon: "Utensils",
    allowedRoles: [ROLES.TRAINER],
  },
  {
    href: "/client-progress",
    label: "Progres klien",
    icon: "LineChart",
    allowedRoles: [ROLES.TRAINER],
  },
  {
    href: "/analytics",
    label: "Analitik",
    icon: "BarChart3",
    allowedRoles: [ROLES.TRAINER],
  },
  {
    href: "/workout-library",
    label: "Katalog latihan",
    icon: "Dumbbell",
    allowedRoles: [ROLES.TRAINER, ROLES.ADMIN],
  },
  {
    href: "/food-library",
    label: "Katalog makanan",
    icon: "Salad",
    allowedRoles: [ROLES.TRAINER, ROLES.ADMIN],
  },
  {
    href: "/ai-plan-reviewer",
    label: "Tinjau program AI",
    icon: "ClipboardCheck",
    allowedRoles: [ROLES.TRAINER],
  },
  {
    href: "/settings",
    label: "Pengaturan",
    icon: "Settings",
    allowedRoles: [ROLES.TRAINER, ROLES.ADMIN],
  },
];

export function normalizeRole(role) {
  if (!role || typeof role !== "string") return null;
  const upper = role.trim().toUpperCase();
  return ROLES[upper] || null;
}

export function hasAllowedRole(role, allowedRoles = []) {
  const normalized = normalizeRole(role);
  if (!normalized) return false;
  return allowedRoles.includes(normalized);
}

export function getDefaultRouteForRole(role) {
  const normalized = normalizeRole(role);
  if (!normalized) return "/login";
  return DEFAULT_ROUTE_BY_ROLE[normalized] || "/login";
}

/**
 * Filter item menu (termasuk submenu `children` bila ada) berdasarkan role.
 * Item yang tidak diizinkan tidak dirender sama sekali (hidden, bukan disabled).
 */
export function filterNavigationByRole(items, role) {
  const normalized = normalizeRole(role);
  if (!normalized || !Array.isArray(items)) return [];

  return items.reduce((acc, item) => {
    if (
      Array.isArray(item.allowedRoles) &&
      !item.allowedRoles.includes(normalized)
    ) {
      return acc;
    }

    if (Array.isArray(item.children)) {
      const visibleChildren = filterNavigationByRole(item.children, normalized);
      if (visibleChildren.length === 0 && !item.href) {
        return acc;
      }
      acc.push({ ...item, children: visibleChildren });
      return acc;
    }

    acc.push(item);
    return acc;
  }, []);
}

/**
 * Periksa apakah sebuah pathname dashboard boleh diakses oleh role tertentu.
 * Memeriksa kecocokan persis maupun sub-route (mis. /clients/[id]).
 */
export function isRouteAllowedForRole(pathname, role) {
  const normalized = normalizeRole(role);
  if (!normalized) return false;

  const cleanPath = String(pathname || "").split("?")[0];
  const matched = NAV_ITEMS.find(
    (item) => cleanPath === item.href || cleanPath.startsWith(`${item.href}/`)
  );

  if (!matched) {
    return normalized === ROLES.ADMIN || normalized === ROLES.TRAINER;
  }

  return matched.allowedRoles.includes(normalized);
}

/**
 * Decode payload JWT (tanpa verifikasi signature; verifikasi penuh tetap di backend)
 * untuk membaca claim `role` di proxy route guard.
 */
export function decodeJwtRole(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const jsonStr =
      typeof atob === "function"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf8");
    const payload = JSON.parse(jsonStr);
    return normalizeRole(payload?.role);
  } catch {
    return null;
  }
}
