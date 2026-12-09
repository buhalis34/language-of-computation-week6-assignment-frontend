// All requests to the backend go through this one function.
// The backend address can be changed with VITE_API_URL (see README).
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error(`Cannot reach the backend at ${API_URL}. Is it running?`);
  }

  // 204 means "success, but nothing to send back"
  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(errorMessage(data));
  }
  return data;
}

// FastAPI sends errors as {"detail": "..."} or, for invalid input,
// {"detail": [{"msg": "..."}, ...]}. Turn both into one readable sentence.
function errorMessage(data) {
  if (typeof data.detail === "string") {
    return data.detail;
  }
  if (Array.isArray(data.detail)) {
    return data.detail.map((problem) => problem.msg).join(". ");
  }
  return "Something went wrong";
}

// The backend sends two kinds of dates:
//   "2026-12-22"                 a plain date (due dates)
//   "2026-12-09T01:30:03.857914" a time in UTC, but without the "Z" at the end
// Read each one correctly so it shows the right day in the user's time zone.
export function formatDate(value) {
  let date;
  if (value.length === 10) {
    const [year, month, day] = value.split("-").map(Number);
    date = new Date(year, month - 1, day);
  } else {
    date = new Date(value.endsWith("Z") ? value : value + "Z");
  }
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
