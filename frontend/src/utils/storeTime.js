/* Store time zone */
export const STORE_TIME_ZONE="America/Toronto";

//Dates as YYYY-MM-DD
const storeDateFormat=new Intl.DateTimeFormat("en-CA",{
    timeZone:STORE_TIME_ZONE,
    year:"numeric",
    month:"2-digit",
    day:"2-digit"
});

/* Convert a timestamp to the store date */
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
