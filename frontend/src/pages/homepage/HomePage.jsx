import {useAuth} from "../../hooks/auth/useAuth.js";

import "../../index.css";
import "../../UserLayout.css";
import "./HomePage.css";

import CustTopbar from "../../components/topbar/CustTopbar";

function HomePage(){
    const {isAuthenticated}=useAuth();
    return (
        <div className="cust-layout">
            <CustTopbar/>
            {isAuthenticated ? (
                <div className="text-center">
                <h1>
                Welcome back.
                You can continue searching through our catalog, or view your shopping cart.
                </h1>
                </div>
            ):(
                <div className="text-center">
                <h1>
                Welcome to Javy! The most popular games, one shop.
                You can get started by searching our catalog!
                </h1>
                </div>
              )}
        </div>
    );
}

export default HomePage;