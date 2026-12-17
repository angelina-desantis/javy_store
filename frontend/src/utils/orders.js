import {STORE_TIME_ZONE} from "./storeTime.js";

//Shipping status labels and badge colours
export const ORDER_STATUS={
    ORDER_PLACED:{label:"Order placed",className:"accent"},
    IN_TRANSIT:{label:"In transit",className:""},
    DELIVERED:{label:"Delivered",className:"good"}
};

export const CARD_NAMES={VISA:"Visa",MASTERCARD:"Mastercard",AMERICAN_EXPRESS:"American Express"};

//Order dates in store time, ex. "Dec 17, 2026"
const orderDateFormat=new Intl.DateTimeFormat("en-CA",{timeZone:STORE_TIME_ZONE,year:"numeric",month:"short",day:"numeric"});

export function money(value){
    return "$"+Number(value||0).toFixed(2);
}

/* Short order number */
export function orderNumber(orderId){
    return "#"+String(orderId||"").slice(0,8).toUpperCase();
}

export function formatOrderDate(date){
    return date?orderDateFormat.format(new Date(date)):"";
}

/* Customer's full name from an order */
export function orderCustomerName(order){
    return [order.customerFirstName,order.customerLastName].filter(Boolean).join(" ")||order.customerEmail||"";
}
