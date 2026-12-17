/* Check the postal code, returns it in caps or null */
export function normalizePostalCode(value){
    const code=(value||"").trim().toUpperCase();
    return /^[A-Z]\d[A-Z] \d[A-Z]\d$/.test(code)?code:null;
}
