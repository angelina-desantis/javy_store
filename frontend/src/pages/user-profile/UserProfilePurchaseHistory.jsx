import {useState,useEffect} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {getOrderHistory,getOrderById} from "../../api/orders/orderService.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";
import OrderTable from "../../components/orders/OrderTable.jsx";
import OrderDetails from "../../components/orders/OrderDetails.jsx";

//Orders per page
const ORDERS_PER_PAGE=10;

/* Load one order and show its details */
function LoadedOrderDetails({orderId,token}){
    const [details,setDetails]=useState(null);
    const [error,setError]=useState("");

    useEffect(()=>{
        let ignore=false;
        getOrderById(orderId,token)
            .then((res)=>{
                if(!ignore){
                    setDetails(res.data.data);
                }
            })
            .catch((err)=>{
                console.log(err);
                if(!ignore){
                    setError("Couldn't load this order's details.");
                }
            });
        return ()=>{
            ignore=true;
        };
    },[orderId,token]);

    if(error){
        return <p className="profile-muted">{error}</p>;
    }
    if(!details){
        return <p className="profile-muted">Loading order details...</p>;
    }
    return <OrderDetails details={details} linkGames/>;
}

/* Purchase history page */
function UserProfilePurchaseHistory(){
    const {token}=useAuth();
    const [orders,setOrders]=useState(null);
    const [error,setError]=useState("");
    const [page,setPage]=useState(0);

    useEffect(()=>{
        if(!token){
            return;
        }
        let ignore=false;
        getOrderHistory(token)
            .then((res)=>{
                if(!ignore){
                    const list=(res.data.data||[]).slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
                    setOrders(list);
                }
            })
            .catch((err)=>{
                console.log(err);
                if(!ignore){
                    setError("Failed to load your orders.");
                }
            });
        return ()=>{
            ignore=true;
        };
    },[token]);

    const list=orders||[];
    const totalPages=Math.ceil(list.length/ORDERS_PER_PAGE);
    const shown=list.slice(page*ORDERS_PER_PAGE,(page+1)*ORDERS_PER_PAGE);

    function goToPage(p){
        setPage(p);
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <div className="profile-header">
                        <h1>Purchase History</h1>
                        <p>Your past orders and where they are now.</p>
                    </div>

                    {error!==""&&<p className="profile-muted profile-message">{error}</p>}
                    {error===""&&orders===null&&<p className="profile-muted profile-message">Loading orders...</p>}

                    {orders!==null&&list.length===0&&(
                        <div className="profile-empty">
                            <p>You haven't placed any orders yet.</p>
                            <Link to="/" className="profile-link">Browse the catalog</Link>
                        </div>
                    )}

                    {list.length>0&&(
                        <div className="profile-card">
                            <div className="profile-card-header">
                                <h2>Orders</h2>
                                <p className="profile-muted">{list.length} {list.length===1?"order":"orders"}</p>
                            </div>
                            <OrderTable
                                key={page}
                                orders={shown}
                                showShipTo
                                renderDetails={(order)=><LoadedOrderDetails orderId={order.orderId} token={token}/>}
                            />

                            {totalPages>1&&(
                                <nav className="profile-pagination" aria-label="Order pages">
                                    <button type="button" className="profile-btn" onClick={()=>goToPage(page-1)} disabled={page===0}>← Previous</button>
                                    <span>Page {page+1} of {totalPages}</span>
                                    <button type="button" className="profile-btn" onClick={()=>goToPage(page+1)} disabled={page>=totalPages-1}>Next →</button>
                                </nav>
                            )}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserProfilePurchaseHistory;
