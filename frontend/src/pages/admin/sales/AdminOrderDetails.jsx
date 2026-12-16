import {useState,useEffect} from "react";
import "./AdminSales.css";
import authClient from "../../../api/auth/authClient.js";

function AdminOrderDetails({order,token,onBack}){
  const [details,setDetails]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  //Load the selected order's details from the backend
  useEffect(()=>{async function loadDetails(){
      try{
        const res=await authClient.get("orders/admin/"+order.id,{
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
  },[order.id,token]);

  return (
    <main className="admin-sales">
      <div className="sales-header">
        <h1>Order Details</h1>
        <button type="button" onClick={onBack}>← Back</button>
      </div>

      {loading&&<p>Loading order details...</p>}
      {error!==""&&<p>{error}</p>}

      {details&&(
        <div className="sales-table-box">
          <h2>Order Information</h2>

          <p>Order ID: {details.orderId}</p>
          <p>Customer: {details.customerFirstName} {details.customerLastName}</p>
          <p>Email: {details.customerEmail}</p>
          <p>Date: {details.date.slice(0,10)}</p>
          <p>Status: {details.shippingStatus}</p>

          <h2>Purchased Games</h2>

          <table className="sales-table">
            <thead>
              <tr>
                <th>Game</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>

            <tbody>
              {details.orderItems.map((item,index)=>(
                <tr key={index}>
                  <td>{item.gameName}</td>
                  <td>${Number(item.unitPrice).toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>${Number(item.lineTotal).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>Subtotal: ${Number(details.subtotal).toFixed(2)}</h3>
          <p>Tax: ${Number(details.tax).toFixed(2)}</p>
          <h3>Total: ${Number(details.total).toFixed(2)}</h3>
        </div>
      )}
    </main>
  );
}

export default AdminOrderDetails;