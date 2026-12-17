import {ORDER_STATUS} from "../../utils/orders.js";
import "./Orders.css";

/* Shipping status as a coloured badge */
function OrderStatusBadge({status}){
    const info=ORDER_STATUS[status]||{label:status||"Unknown",className:""};
    return <span className={"order-status "+info.className}>{info.label}</span>;
}

export default OrderStatusBadge;
