import {Fragment,useState} from "react";
import OrderStatusBadge from "./OrderStatusBadge.jsx";
import {money,orderNumber,formatOrderDate,orderCustomerName} from "../../utils/orders.js";
import "./Orders.css";

/* Table of orders, used by the customer's purchase history and the admin panel.
   showCustomer / showShipTo: extra columns
   onView: called with the order when View Details is clicked (admin)
   renderDetails: open the order's details under its row instead (customer) */
function OrderTable({orders,showCustomer=false,showShipTo=false,onView,renderDetails}){
    const [openId,setOpenId]=useState(null);
    const columns=4+(showCustomer?1:0)+(showShipTo?1:0)+((onView||renderDetails)?1:0);

    return (
        <table className="order-table">
            <thead>
                <tr>
                    <th>Order</th>
                    <th>Date</th>
                    {showCustomer&&<th>Customer</th>}
                    {showShipTo&&<th>Ship To</th>}
                    <th>Status</th>
                    <th className="num">Total</th>
                    {(onView||renderDetails)&&<th><span className="order-sr-only">Details</span></th>}
                </tr>
            </thead>
            <tbody>
                {orders.map((order)=>{
                    const open=renderDetails&&openId===order.orderId;
                    return (
                        <Fragment key={order.orderId}>
                            <tr className={open?"order-row open":"order-row"}>
                                <td className="order-number" title={order.orderId}>{orderNumber(order.orderId)}</td>
                                <td>{formatOrderDate(order.date)}</td>
                                {showCustomer&&<td>{orderCustomerName(order)}</td>}
                                {showShipTo&&<td>{order.shippingAddress?order.shippingAddress.city+", "+order.shippingAddress.province:"—"}</td>}
                                <td><OrderStatusBadge status={order.shippingStatus}/></td>
                                <td className="num">{money(order.total)}</td>
                                {onView&&(
                                    <td className="num">
                                        <button type="button" className="order-link" onClick={()=>onView(order)}>View Details</button>
                                    </td>
                                )}
                                {renderDetails&&(
                                    <td className="num">
                                        <button type="button" className="order-link" onClick={()=>setOpenId(open?null:order.orderId)} aria-expanded={open}>
                                            {open?"Hide details":"View details"}
                                        </button>
                                    </td>
                                )}
                            </tr>
                            {open&&(
                                <tr className="order-details-row">
                                    <td colSpan={columns}>{renderDetails(order)}</td>
                                </tr>
                            )}
                        </Fragment>
                    );
                })}
            </tbody>
        </table>
    );
}

export default OrderTable;
