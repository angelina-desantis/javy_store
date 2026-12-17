import {useAuth} from "../../hooks/auth/useAuth.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";
import AddressBook from "../../components/address-book/AddressBook.jsx";

/* The customer's saved shipping addresses (up to 3) */
function UserProfileShipping(){
    const {token}=useAuth();

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <div className="profile-header">
                        <h1>Shipping Information</h1>
                        <p>Where we send your orders. Your default address is used at checkout.</p>
                    </div>
                    <AddressBook kind="shipping" token={token}/>
                </section>
            </main>
        </div>
    );
}

export default UserProfileShipping;
