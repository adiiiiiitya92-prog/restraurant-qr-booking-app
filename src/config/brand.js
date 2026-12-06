// Single source of truth for the café's branding (matches the Junio 8 website).
// Kept in code rather than .env so an old VITE_RESTAURANT_NAME can't override it.
export const BRAND = {
  name: 'Junio 8 Café',
  shortName: 'Junio 8',
  tagline: 'Play · Sip · Conquer',
};

// Printed on customer bills. Set these in .env / Vercel env (VITE_BILL_*) once the
// café confirms them. GSTIN: only print it (and split CGST/SGST) if the café is
// actually GST-registered.
const env = import.meta.env;
export const BILL = {
  address: env.VITE_BILL_ADDRESS || 'Trimurti Nagar, Nagpur',
  phone: env.VITE_BILL_PHONE || '',
  gstin: (env.VITE_BILL_GSTIN || '').trim().toUpperCase(),
  fssai: env.VITE_BILL_FSSAI || '',
  footer: env.VITE_BILL_FOOTER || 'Thank you! Visit again.',
};
