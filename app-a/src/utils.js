/**
 * Format an ISO date string (YYYY-MM-DD) as DD/MM/YYYY for display.
 */
export function formatDate(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Return true when an existing booking overlaps with the requested date and time range.
 */
export function hasTimeOverlap(booking, date, startTime, endTime) {
  if (!date || !startTime || !endTime || endTime <= startTime) return false;
  return booking.date === date && booking.start_time < endTime && booking.end_time > startTime;
}
