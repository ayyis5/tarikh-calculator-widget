import { getCurrentWindow } from "@tauri-apps/api/window";

const SABAH_HOLIDAYS_2027 = [
  "2027-01-01", // Tahun Baharu
  "2027-02-06", // Tahun Baharu Cina Hari 1
  "2027-02-07", // Tahun Baharu Cina Hari 2
  "2027-02-08", // Cuti Ganti Tahun Baharu Cina
  "2027-03-10", // Hari Raya Aidilfitri
  "2027-03-11", // Hari Raya Aidilfitri Hari 2
  "2027-03-26", // Good Friday
  "2027-03-30", // Hari Jadi YDP Negeri Sabah
  "2027-05-01", // Hari Pekerja
  "2027-05-17", // Hari Raya Korban
  "2027-05-20", // Hari Wesak
  "2027-05-30", // Pesta Kaamatan Hari 1
  "2027-05-31", // Pesta Kaamatan Hari 2
  "2027-06-07", // Hari Keputeraan Agong
  "2027-06-26", // Awal Muharam
  "2027-08-31", // Hari Kebangsaan
  "2027-09-16", // Hari Malaysia
  "2027-10-28", // Hari Deepavali
  "2027-11-06", // Maulidur Rasul
  "2027-12-24", // Christmas Eve
  "2027-12-25", // Hari Krismas
];

const HOLIDAY_NAMES_2027 = {
  "2027-01-01": "Tahun Baharu",
  "2027-02-06": "Tahun Baharu Cina",
  "2027-02-07": "Tahun Baharu Cina",
  "2027-02-08": "Tahun Baharu Cina",
  "2027-03-10": "Hari Raya Aidilfitri",
  "2027-03-11": "Hari Raya Aidilfitri",
  "2027-03-26": "Good Friday",
  "2027-03-30": "Hari Jadi YDP Negeri Sabah",
  "2027-05-01": "Hari Pekerja",
  "2027-05-17": "Hari Raya Korban",
  "2027-05-20": "Hari Wesak",
  "2027-05-30": "Pesta Kaamatan",
  "2027-05-31": "Pesta Kaamatan",
  "2027-06-07": "Hari Keputeraan Agong",
  "2027-06-26": "Awal Muharam",
  "2027-08-31": "Hari Kebangsaan",
  "2027-09-16": "Hari Malaysia",
  "2027-10-28": "Hari Deepavali",
  "2027-11-06": "Maulidur Rasul",
  "2027-12-24": "Christmas Eve",
  "2027-12-25": "Hari Krismas",
};

const SABAH_HOLIDAYS_2027_SET = new Set(SABAH_HOLIDAYS_2027);

const WEEKDAYS_MS = [
  "Ahad",
  "Isnin",
  "Selasa",
  "Rabu",
  "Khamis",
  "Jumaat",
  "Sabtu",
];

const MONTHS_MS = [
  "Jan",
  "Feb",
  "Mac",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Ogos",
  "Sep",
  "Okt",
  "Nov",
  "Dis",
];

const DEFAULT_DAYS = 108;
const THEME_STORAGE_KEY = "tarikh-calculator-theme";

function pad2(value) {
  return String(value).padStart(2, "0");
}

function getTodayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function parseISODate(isoString) {
  const parts = isoString.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }
  const [year, month, day] = parts;
  return new Date(Date.UTC(year, month - 1, day));
}

function toISODateUTC(date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

function addDaysUTC(date, days) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days)
  );
}

function formatMalayDate(date) {
  const weekday = WEEKDAYS_MS[date.getUTCDay()];
  const day = date.getUTCDate();
  const month = MONTHS_MS[date.getUTCMonth()];
  return `${weekday}, ${day} ${month}`;
}

function isSabahWeekend(date) {
  const dayOfWeek = date.getUTCDay();
  return dayOfWeek === 6 || dayOfWeek === 0;
}

function isSabahHoliday2027(date) {
  if (date.getUTCFullYear() !== 2027) {
    return false;
  }
  return SABAH_HOLIDAYS_2027_SET.has(toISODateUTC(date));
}

export function calculateTargetDate(startDateISO, dayOffset) {
  const startDate = parseISODate(startDateISO);
  if (!startDate || !Number.isFinite(dayOffset)) {
    return null;
  }

  const originalDate = addDaysUTC(startDate, Math.trunc(dayOffset));
  let finalDate = new Date(originalDate.getTime());

  const encounteredHolidays = [];
  let hitWeekend = false;

  while (true) {
    const weekend = isSabahWeekend(finalDate);
    const holiday = isSabahHoliday2027(finalDate);

    if (!weekend && !holiday) {
      break;
    }

    if (holiday) {
      const holidayName = HOLIDAY_NAMES_2027[toISODateUTC(finalDate)];
      if (holidayName && !encounteredHolidays.includes(holidayName)) {
        encounteredHolidays.push(holidayName);
      }
    }

    if (weekend) {
      hitWeekend = true;
    }

    finalDate = addDaysUTC(finalDate, 1);
  }

  const originalFormatted = formatMalayDate(originalDate);
  const finalFormatted = formatMalayDate(finalDate);
  const wasAdjusted = finalDate.getTime() !== originalDate.getTime();

  let adjustmentText = "Tarikh asal, tiada anjakan - Hari bekerja";
  if (wasAdjusted) {
    let reason = "Hujung minggu";
    if (encounteredHolidays.length > 0) {
      reason = `Cuti: ${encounteredHolidays.join(", ")}`;
    } else if (hitWeekend) {
      reason = "Hujung minggu";
    }
    adjustmentText = `Asal: ${originalFormatted} - Dianjak ke ${finalFormatted} (${reason})`;
  }

  return {
    resultText: finalFormatted,
    adjustmentText,
    wasAdjusted,
  };
}

function initApp() {
  const startDateInput = document.getElementById("start-date");
  const dayCountInput = document.getElementById("day-count");
  const resultTextEl = document.getElementById("result-text");
  const adjustmentInfoEl = document.getElementById("adjustment-info");
  const copyBtn = document.getElementById("copy-btn");
  const resetBtn = document.getElementById("reset-btn");
  const pinBtn = document.getElementById("pin-btn");
  const themeBtn = document.getElementById("theme-btn");

  let isPinned = true;
  let copyTimer = null;

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    themeBtn.setAttribute("aria-pressed", String(isDark));
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  }

  function updateResult() {
    const startVal = startDateInput.value;
    const rawDays = dayCountInput.value.trim();

    if (!startVal || rawDays === "" || rawDays === "-") {
      resultTextEl.textContent = "-";
      adjustmentInfoEl.textContent = "";
      adjustmentInfoEl.classList.remove("is-adjusted");
      return;
    }

    const parsedDays = Number(rawDays);
    if (!Number.isFinite(parsedDays)) {
      resultTextEl.textContent = "-";
      adjustmentInfoEl.textContent = "";
      adjustmentInfoEl.classList.remove("is-adjusted");
      return;
    }

    const calc = calculateTargetDate(startVal, parsedDays);
    if (!calc) {
      resultTextEl.textContent = "-";
      adjustmentInfoEl.textContent = "";
      adjustmentInfoEl.classList.remove("is-adjusted");
      return;
    }

    resultTextEl.textContent = calc.resultText;
    adjustmentInfoEl.textContent = calc.adjustmentText;
    adjustmentInfoEl.classList.toggle("is-adjusted", calc.wasAdjusted);
  }

  async function setPinnedState(pinned) {
    isPinned = pinned;
    pinBtn.classList.toggle("is-pinned", isPinned);
    pinBtn.setAttribute("aria-pressed", String(isPinned));
    pinBtn.title = isPinned ? "Dipin di Atas (Klik untuk nyahpin)" : "Pin ke Atas";

    if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
      try {
        await getCurrentWindow().setAlwaysOnTop(isPinned);
      } catch (err) {
        console.error("Failed to toggle alwaysOnTop:", err);
      }
    }
  }

  async function copyResultToClipboard() {
    const text = resultTextEl.textContent.trim();
    if (!text || text === "-") {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    copyBtn.textContent = "Disalin!";
    if (copyTimer) {
      clearTimeout(copyTimer);
    }
    copyTimer = setTimeout(() => {
      copyBtn.textContent = "Salin Tarikh";
    }, 1500);
  }

  function resetToToday() {
    startDateInput.value = getTodayISO();
    dayCountInput.value = String(DEFAULT_DAYS);
    updateResult();
  }

  // Restore saved theme
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
  applyTheme(savedTheme);

  // Initialize defaults
  startDateInput.value = getTodayISO();
  dayCountInput.value = String(DEFAULT_DAYS);
  updateResult();

  // Instant updates on every input change
  startDateInput.addEventListener("input", updateResult);
  startDateInput.addEventListener("change", updateResult);
  dayCountInput.addEventListener("input", updateResult);
  dayCountInput.addEventListener("change", updateResult);

  // Button behaviours
  copyBtn.addEventListener("click", copyResultToClipboard);
  resetBtn.addEventListener("click", resetToToday);
  pinBtn.addEventListener("click", () => setPinnedState(!isPinned));
  themeBtn.addEventListener("click", () => {
    const currentlyDark =
      document.documentElement.getAttribute("data-theme") === "dark";
    applyTheme(currentlyDark ? "light" : "dark");
  });
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initApp);
}
