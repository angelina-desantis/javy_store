import "./AdminCustomers.css";
import "./CustomerDetails.css";
import {useState,useEffect} from "react";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";
import {useModal} from "../../../hooks/useModal.jsx";

function CustomerDetails({customer,onBack,onSave,onViewAddresses}){
  const [editing,setEditing]=useState(false);
  const [name,setName]=useState(customer.name);
  const [email,setEmail]=useState(customer.email);
  const [token]=useLocalStorage("token",null);
  const {modal,showMessage}=useModal();

  //Store real customer orders
  const [history,setHistory]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  //Loads the selected customer's purchase history from the backend.
  //It gets all pages of orders and updates the table.
  useEffect(()=>{async function loadOrders(){
      if(!token){
        setError("Please log in with an admin account.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try{
        let allOrders=[];
        let page=0;
        let total=0;
        let received=0;
        //do-while loop to get all pages of orders. Each time add the new orders to the array using concat
        do{
          const res=await authClient.get("orders/admin/user/"+customer.id,{
          params:{page:page,size:100},
          headers:{Authorization:`Bearer ${token}`}
        });

        const data=res.data.data;
        received=data.content.length;

        allOrders=allOrders.concat(data.content);
        total=data.totalElements;
        page++;
      }while(allOrders.length<total&&received>0);

        const orderList=allOrders.map((order)=>({
          id:order.orderId,
          date:new Date(order.date).toLocaleDateString(),
          total:Number(order.total),
          status:order.shippingStatus
        }));

        setHistory(orderList);
      }catch(err){
        console.log(err);
        setError(err.response?.data?.message || "Failed to load orders.");
      }

      setLoading(false);
    }

    loadOrders();
  },[customer.id,token]);
    //handle change n save customers name
    async function handleSave(){
    if(!name.trim()){
      showMessage("Missing name","Please enter a name.");
      return;
    }
    const success=await onSave({...customer,name:name.trim()});

    if(success){
      setEditing(false);
    }
  }
  let totalOrders=history.length;

  if(loading){
    totalOrders="Loading...";
  }else if(error){
    totalOrders="—";
  }
  return (
    <main className="customer-details">
      <div className="customers-header admin-header-with-back">
        <h1>Customer Details</h1>
        <div className="admin-customer-identity">
          <span className="admin-customer-name">{customer.name}</span>
          <span className="admin-customer-email">{customer.email}</span>
        </div>
        <button type="button" className="admin-back-button" onClick={onBack}>← Back</button>
      </div>

      <div className="customer-info">
        <h2>Customer Information</h2>

        {editing ? (
          <div className="customer-edit">
            <label>Name</label>
            <input type="text" value={name} onChange={(e)=>setName(e.target.value)}/>

            <label>Email</label>
            <input type="email" value={email} disabled/>

            <div className="customer-edit-buttons">
              <button type="button" onClick={()=>{
                setName(customer.name);
                setEditing(false);
              }}>
                Cancel
              </button>

              <button type="button" onClick={handleSave}>
                Save Changes
              </button>
            </div>
          </div>
        ):(
          <div>
            <p>Name: {customer.name}</p>
            <p>Email: {customer.email}</p>
            <p>Customer ID: {customer.id}</p>
            <p>Total Orders: {totalOrders}</p>
            
            <button type="button" className="customer-edit-btn" onClick={()=>setEditing(true)}>
              Edit Customer
            </button>
            <button type="button" className="customer-edit-btn" onClick={()=>onViewAddresses(customer)}>
              Manage Addresses
            </button>
          </div>
        )}
      </div>

      <div className="customer-history">
        <h2>Purchase History</h2>

        {loading &&<p>Loading orders...</p>}
        {error!=="" &&<p>{error}</p>}

        {!loading && error==="" &&(
          <>
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {history.map((order)=>(
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.date}</td>
                    <td>${order.total.toFixed(2)}</td>
                    <td>{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {history.length===0&&<p>No orders found.</p>}
          </>
        )}
      </div>

      {modal}
    </main>
  );
}

export default CustomerDetails;