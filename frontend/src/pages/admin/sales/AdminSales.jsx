import {useState,useEffect} from "react";
import "./AdminSales.css";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";
import {formatStoreDate} from "../../../utils/storeTime.js";

// Number of orders requested from the backend per page.
const ORDERS_PER_PAGE=15;

function AdminSales({games,customers,onViewOrder}){
  const [customer,setCustomer]=useState("");
  const [product,setProduct]=useState("");
  const [date,setDate]=useState("");
  const [page,setPage]=useState(0);
  const [orders,setOrders]=useState([]);
  const [totalPages,setTotalPages]=useState(0);
  const [totalOrders,setTotalOrders]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [token]=useLocalStorage("token",null);

  //Load one page of orders from the backend, filtered by customer or game, and by date.
  useEffect(()=>{
    // Ignore a response that arrives after the filters or page have changed again.
    let ignore=false;

    async function loadOrders(){
      if(!token){
        setError("Please log in with an admin account.");
        setLoading(false);
        return;
      }
      setLoading(true);

      // The backend filters by one customer or one game, not both at once.
      let url="orders/admin";
      if(customer!==""){
        url="orders/admin/user/"+customer;
      }else if(product!==""){
        url="orders/admin/catalog/"+product;
      }

      // The backend turns from/to into whole days in the store's time zone.
      const params={page:page,size:ORDERS_PER_PAGE};
      if(date!==""){
        params.from=date;
        params.to=date;
      }

      try{
        const res=await authClient.get(url,{
          params:params,
          headers:{Authorization:`Bearer ${token}`}
        });
        if(ignore){
          return;
        }

        const data=res.data.data;
        const orderList=data.content.map((order)=>({
          id:order.orderId,
          customer:order.customerFirstName+" "+order.customerLastName,
          total:Number(order.total),
          date:formatStoreDate(order.date),
          status:order.shippingStatus
        }));
        setOrders(orderList);
        setTotalPages(data.totalPages);
        setTotalOrders(data.totalElements);
        setError("");
      }catch(err){
        if(ignore){
          return;
        }
        console.log(err);
        setOrders([]);
        setTotalPages(0);
        setTotalOrders(0);
        setError(err.response?.data?.message||"Failed to load orders.");
      }
      setLoading(false);
    }
    loadOrders();

    return ()=>{
      ignore=true;
    };
  },[token,customer,product,date,page]);

  // Changing a filter starts again from the first page.
  function changeCustomer(value){
    setCustomer(value);
    if(value!==""){
      setProduct("");
    }
    setPage(0);
  }

  function changeProduct(value){
    setProduct(value);
    if(value!==""){
      setCustomer("");
    }
    setPage(0);
  }

  function changeDate(value){
    setDate(value);
    setPage(0);
  }

  // Customers listed alphabetically in the dropdown.
  const customerOptions=customers.slice().sort((a,b)=>a.name.localeCompare(b.name));

  const firstShown=page*ORDERS_PER_PAGE+1;
  const lastShown=page*ORDERS_PER_PAGE+orders.length;

  return (
    <main className="admin-sales">
      <div className="sales-header">
        <h1>Sales</h1>
        <p>View sales history and customer orders.</p>
      </div>

      <div className="sales-table-box">
        <h2>All Orders</h2>

        <div className="sales-filters">
          <select value={customer} onChange={(e)=>changeCustomer(e.target.value)}>
            <option value="">All Customers</option>
            {customerOptions.map((c)=>(
              <option key={c.id} value={c.id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>

          <select value={product} onChange={(e)=>changeProduct(e.target.value)}>
            <option value="">All Games</option>
              {games.map((game)=>(
            <option key={game.id} value={game.id}>
              {game.name}
            </option>
          ))}
          </select>

          <input type="date" value={date} onChange={(e)=>changeDate(e.target.value)}/>
          <button type="button" onClick={()=>changeDate("")}>
            Clear Date
          </button>
        </div>
        <p className="sales-filter-note">Filter by a customer or a game (not both), plus a date.</p>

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
                {orders.map((order)=>(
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

            {orders.length===0&&<p>No orders found.</p>}
          </>
        )}

        {error===""&&totalPages>1&&(
          <div className="sales-pagination">
            <button type="button" onClick={()=>setPage(page-1)} disabled={loading||page===0}>
              Previous
            </button>
            <span>
              Page {page+1} of {totalPages}
              {orders.length>0&&<> · showing {firstShown}–{lastShown} of {totalOrders}</>}
            </span>
            <button type="button" onClick={()=>setPage(page+1)} disabled={loading||page>=totalPages-1}>
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminSales;
