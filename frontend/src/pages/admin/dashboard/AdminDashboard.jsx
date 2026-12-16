import {useState,useEffect} from "react";
import "./AdminDashboard.css";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";

// Number of orders shown per page in the orders table.
const ORDERS_PER_PAGE=5;

function AdminDashboard({games,customers}){
  /*
  const orders=[
    {id:1001,customer:"Eric Chen",total:79.99},
    {id:1002,customer:"Eric Chen",total:39.99},
    {id:1003,customer:"Sarah Lee",total:119.98},
    {id:1004,customer:"Alex Wong",total:19.99}
  ];
  */
  const [orders,setOrders]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [token]=useLocalStorage("token",null);
  const [currentPage,setCurrentPage]=useState(0);

  useEffect(()=>{async function loadOrders(){
      if(!token){
        setError("Please log in with an admin account.");
        setLoading(false);
        return;
      }

      try{
        let allOrders=[];
        let page=0;
        let total=0;
        let received=0;

        // Get all pages of orders from the backend.
        do{
          const res=await authClient.get("orders/admin",{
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
          customer:order.customerFirstName+" "+order.customerLastName,
          total:Number(order.total),
          date:order.date
        }));

        setOrders(orderList);
        setError("");
      }catch(err){
        console.log(err);
        setError(err.response?.data?.message || "Failed to load dashboard.");
      }

      setLoading(false);
    }

    loadOrders();
  },[token]);

  //Calculate revenue from real orders.
  let revenue=0;

  for(let i=0;i<orders.length;i++){
    revenue=revenue+orders[i].total;
  }

  //Sort orders newest first.
  const sortedOrders=orders.slice();
  sortedOrders.sort(function(a,b){
    return new Date(b.date)-new Date(a.date);
  });

  //Split the sorted orders into pages and show the current one.
  const totalPages=Math.max(1,Math.ceil(sortedOrders.length/ORDERS_PER_PAGE));
  const page=Math.min(currentPage,totalPages-1);
  const pageStart=page*ORDERS_PER_PAGE;
  const recentOrders=sortedOrders.slice(pageStart,pageStart+ORDERS_PER_PAGE);

  return (
    <main className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Overview of your store.</p>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-card">
          <p>Total Games</p>
          <h2>{games.length}</h2>
        </div>

        <div className="dashboard-card">
          <p>Total Customers</p>
          <h2>{customers.length}</h2>
        </div>

        <div className="dashboard-card">
          <p>Total Orders</p>
          <h2>{loading?"...":error?"—":orders.length}</h2>
        </div>

        <div className="dashboard-card">
          <p>Total Revenue</p>
          <h2>{loading?"...":error?"—":"$"+revenue.toFixed(2)}</h2>
        </div>
      </div>

      <div className="dashboard-orders">
        <h2>Orders <span className="dashboard-orders-hint">(newest first)</span></h2>

        {loading && <p>Loading orders...</p>}
        {error!=="" && <p>{error}</p>}

        {!loading && error==="" && (
          <>
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order)=>(
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer}</td>
                    <td>${order.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {recentOrders.length===0 && <p>No orders found.</p>}

            {sortedOrders.length>ORDERS_PER_PAGE && (
              <div className="dashboard-pagination">
                <button type="button" onClick={()=>setCurrentPage(page-1)} disabled={page===0}>
                  Previous
                </button>
                <span>
                  Page {page+1} of {totalPages} · showing {pageStart+1}–{pageStart+recentOrders.length} of {sortedOrders.length}
                </span>
                <button type="button" onClick={()=>setCurrentPage(page+1)} disabled={page>=totalPages-1}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
export default AdminDashboard;