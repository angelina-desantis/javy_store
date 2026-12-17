/* Canadian postal code check: letter digit letter, space, digit letter digit (e.g. "M5V 2T6").
   Returns the code in upper case if valid, or null if not. */
export function normalizePostalCode(value){
    const code=(value||"").trim().toUpperCase();
    return /^[A-Z]\d[A-Z] \d[A-Z]\d$/.test(code)?code:null;
}
