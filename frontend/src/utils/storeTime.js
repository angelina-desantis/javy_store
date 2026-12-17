/* The store's time zone. Must match the backend's app.reports.timezone
   (default America/Toronto), which decides which day an order belongs to. */
export const STORE_TIME_ZONE="America/Toronto";

// en-CA formats dates as YYYY-MM-DD, the same format as <input type="date">.
const storeDateFormat=new Intl.DateTimeFormat("en-CA",{
    timeZone:STORE_TIME_ZONE,
    year:"numeric",
    month:"2-digit",
    day:"2-digit"
});

/* Turn an order timestamp from the backend (UTC, e.g. "2026-12-16T02:30:00Z")
   into the calendar date in the store's time zone, e.g. "2026-12-15". */
export function formatStoreDate(timestamp){
    if(!timestamp){
        return "";
    }
    const date=new Date(timestamp);
    if(Number.isNaN(date.getTime())){
        return "";
    }
    return storeDateFormat.format(date);
}
