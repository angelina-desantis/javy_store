import {useState,useEffect} from "react";
import "./AdminSales.css";
import authClient from "../../../api/auth/authClient.js";
import OrderDetails from "../../../components/orders/OrderDetails.jsx";
import OrderStatusBadge from "../../../components/orders/OrderStatusBadge.jsx";
import {formatOrderDate,orderCustomerName} from "../../../utils/orders.js";

function AdminOrderDetails({orderId,token,onBack}){
  const [details,setDetails]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  //Load the selected order's details from the backend
  useEffect(()=>{async function loadDetails(){
      try{
        const res=await authClient.get("orders/admin/"+orderId,{
          headers:{Authorization:`Bearer ${token}`}
        });

        setDetails(res.data.data);
      }catch(err){
        console.log(err);
        setError("Failed to load order details.");
      }
      setLoading(false);
    }
    loadDetails();
  },[orderId,token]);

  return (
    <main className="admin-sales admin-order-page">
      <div className="sales-header admin-header-with-back">
        <h1>Order Details</h1>
        <button type="button" className="admin-back-button" onClick={onBack}>← Back</button>
      </div>

      {loading&&<p>Loading order details...</p>}
      {error!==""&&<p>{error}</p>}

      {details&&(
        <div className="sales-table-box">
          <h2>Order Information</h2>

          <dl className="admin-order-info">
            <dt>Order ID</dt><dd>{details.orderId}</dd>
            <dt>Customer</dt><dd>{orderCustomerName(details)}</dd>
            <dt>Email</dt><dd>{details.customerEmail}</dd>
            <dt>Date</dt><dd>{formatOrderDate(details.date)}</dd>
            <dt>Status</dt><dd><OrderStatusBadge status={details.shippingStatus}/></dd>
          </dl>

          <h2 className="order-items-title">Purchased Games</h2>
          <OrderDetails details={details}/>
        </div>
      )}
    </main>
  );
}

export default AdminOrderDetails;
