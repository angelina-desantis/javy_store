import {useState,useEffect} from "react";
import "./AdminSales.css";
import authClient from "../../../api/auth/authClient.js";
import OrderDetails from "../../../components/orders/OrderDetails.jsx";
import OrderStatusBadge from "../../../components/orders/OrderStatusBadge.jsx";
import {formatOrderDate,orderCustomerName,ORDER_STATUS} from "../../../utils/orders.js";
import {useModal} from "../../../hooks/useModal.jsx";

function AdminOrderDetails({orderId,token,onBack}){
  const [details,setDetails]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [savingStatus,setSavingStatus]=useState(false);
  const [statusSaved,setStatusSaved]=useState(false);
  const {modal,showMessage}=useModal();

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

  //Change the order's shipping status
  async function changeStatus(status){
    if(status===details?.shippingStatus){
      return;
    }
    setSavingStatus(true);
    setStatusSaved(false);
    try{
      const res=await authClient.patch("orders/admin/"+orderId+"/status",{shippingStatus:status},{
        headers:{Authorization:`Bearer ${token}`}
      });
      setDetails(res.data.data);
      setStatusSaved(true);
    }catch(err){
      console.log(err);
      showMessage("Couldn't update status",err.response?.data?.message||"Failed to update the order status. Please try again.");
    }
    setSavingStatus(false);
  }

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
            <dt>Status</dt>
            <dd className="admin-order-status">
              <OrderStatusBadge status={details.shippingStatus}/>
              <label>
                <span className="admin-order-status-label">Change to</span>
                <select value={details.shippingStatus} onChange={(e)=>changeStatus(e.target.value)} disabled={savingStatus} aria-label="Order status">
                  {Object.entries(ORDER_STATUS).map(([value,info])=>(
                    <option key={value} value={value}>{info.label}</option>
                  ))}
                </select>
              </label>
              {savingStatus&&<span className="admin-order-status-note">Saving...</span>}
              {statusSaved&&!savingStatus&&<span className="admin-order-status-note saved">Saved ✓</span>}
            </dd>
          </dl>

          <h2 className="order-items-title">Purchased Games</h2>
          <OrderDetails details={details}/>
        </div>
      )}

      {modal}
    </main>
  );
}

export default AdminOrderDetails;
