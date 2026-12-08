/**
 * Format an ISO date string to DD/MM/YYYY.
 */
export const formatDate = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

/**
 * Round a fee to the nearest rupee (whole number).
 */
export const roundToRupee = (amount) => Math.round(amount);