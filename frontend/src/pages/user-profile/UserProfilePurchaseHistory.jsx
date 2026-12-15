import {useState,useEffect} from "react";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {getOrderHistory} from "../../api/orders/orderService.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

// Get purchase history from backend
function UserProfilePurchaseHistory(){
    const {token}=useAuth();
    const [orderHistory,setOrderHistory]=useState([]);

    useEffect(()=>{
        async function loadOrders(){
            if(!token){
                return;
            }

            try{
                const res=await getOrderHistory(token);
                setOrderHistory(res.data.data);
            }catch(err){
                console.log(err);
            }
        }

        loadOrders();
    },[token]);

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <h1>Purchase History</h1>

                    {orderHistory.length===0 ? (
                        <p>You have not made any orders.</p>
                    ):(
                        orderHistory.map((order)=>(
                            <div className="orderHistory-item" key={order.orderId}>
                                <h2>{new Date(order.date).toLocaleDateString()}</h2>
                                <p>Total: ${Number(order.total).toFixed(2)}</p>
                            </div>
                        ))
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserProfilePurchaseHistory;