// Checkout field validation. Pure functions, no DOM: each returns an error message or ''.

export const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

/** Indian mobile: 10 digits starting 6-9, optionally written with +91, 91 or 0 in front. Returns the 10 digits or null. */
export function normaliseMobile(value) {
  const digits = String(value ?? '').replace(/[\s()-]/g, '').replace(/^\+/, '');
  const m = digits.match(/^(?:91|0)?([6-9]\d{9})$/);
  return m ? m[1] : null;
}

export const validators = {
  name: (v) => (String(v ?? '').trim().length >= 2 ? '' : 'Enter your full name.'),
  mobile: (v) => (normaliseMobile(v) ? '' : 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.'),
  email: (v) => (!String(v ?? '').trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()) ? '' : 'Enter a valid email address, or leave it empty.'),
  line1: (v) => (String(v ?? '').trim().length >= 5 ? '' : 'Enter your house number and street.'),
  pin: (v) => (/^[1-9]\d{5}$/.test(String(v ?? '').trim()) ? '' : 'Enter a 6-digit pin code.'),
  city: (v) => (String(v ?? '').trim().length >= 2 ? '' : 'Enter your city or town.'),
  state: (v) => (STATES.includes(v) ? '' : 'Choose your state.'),
};

export const STEP_FIELDS = [['name', 'mobile', 'email'], ['line1', 'pin', 'city', 'state'], [], []];

/** Errors for the given fields: { field: message } with only failing fields. */
export function validate(form, fields) {
  const errors = {};
  for (const f of fields) {
    const msg = validators[f]?.(form[f]);
    if (msg) errors[f] = msg;
  }
  return errors;
}
