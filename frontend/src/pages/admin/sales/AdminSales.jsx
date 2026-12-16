import {useState,useEffect} from "react";
import "./AdminSales.css";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";

function AdminSales({games,onViewOrder}){
  const [search,setSearch]=useState("");
  const [date,setDate]=useState("");
  const [orders,setOrders]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [token]=useLocalStorage("token",null);
  const [product,setProduct]=useState("");
  //Load all customer orders from backend
  useEffect(()=>{async function loadOrders(){
      if(!token){
        setError("Please log in with an admin account.");
        setLoading(false);
        return;
      }
      setLoading(true);
      try{
        let allOrders=[];
        let page=0;
        let total=0;
        let received=0;
        // Get all pages of orders.
        do{
          let url="orders/admin";
          if(product!==""){
            url="orders/admin/catalog/"+product;
          }

          const res=await authClient.get(url,{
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
          date:order.date.slice(0,10),
          status:order.shippingStatus
        }));
        setOrders(orderList);
        setError("");
      }catch(err){
        console.log(err);
        setError(err.response?.data?.message||"Failed to load orders.");
      }
      setLoading(false);
    }
    loadOrders();
  },[token,product]);

  //Filter orders by customer name ID or date
  const filtered=orders.filter((order)=>{
    const matchSearch=order.customer.toLowerCase().includes(search.toLowerCase())||
      String(order.id).toLowerCase().includes(search.toLowerCase());
    const matchDate=date===""||order.date===date;

    return matchSearch&&matchDate;
  });

  return (
    <main className="admin-sales">
      <div className="sales-header">
        <h1>Sales</h1>
        <p>View sales history and customer orders.</p>
      </div>

      <div className="sales-table-box">
        <h2>All Orders</h2>

        <div className="sales-filters">
          <input type="text" placeholder="Search customer or order ID..." value={search} onChange={(e)=>setSearch(e.target.value)}/>

          <select value={product} onChange={(e)=>setProduct(e.target.value)}>
            <option value="">All Games</option>
              {games.map((game)=>(
            <option key={game.id} value={game.id}>
              {game.name}
            </option>
          ))}
          </select>

          <input type="date" value={date} onChange={(e)=>setDate(e.target.value)}/>
          <button type="button" onClick={()=>setDate("")}>
            Clear Date
          </button>
        </div>

        {loading&&<p>Loading orders...</p>}
        {error!==""&&<p>{error}</p>}
        {!loading&&error===""&&(
          <>
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((order)=>(
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer}</td>
                    <td>${order.total.toFixed(2)}</td>
                    <td>{order.date}</td>
                    <td>{order.status}</td>
                    <td>
                      <button type="button" className="view-order" onClick={()=>onViewOrder(order)}>
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length===0&&<p>No orders found.</p>}
          </>
        )}
      </div>
    </main>
  );
}

export default AdminSales;