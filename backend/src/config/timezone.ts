/**
 * Run the API in the hospitals' local time zone.
 *
 * Slot generation and "today" queries use Date#setHours, which works in the process time zone.
 * Render runs in UTC, so "09:00" became 09:00 UTC (2:30 PM IST) and a date picked in India
 * (midnight IST = 18:30 UTC the day before) landed on the previous day.
 * Must be imported before anything else in the entry file.
 */
process.env.TZ = process.env.APP_TIMEZONE || "Asia/Kolkata";

export {};
