import {useAuth} from "../../hooks/auth/useAuth.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";
import AddressBook from "../../components/address-book/AddressBook.jsx";

/* The customer's saved billing addresses (up to 3) */
function UserProfileBillingAddress(){
    const {token}=useAuth();

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <div className="profile-header">
                        <h1>Billing Address</h1>
                        <p>The addresses your payment cards are billed to.</p>
                    </div>
                    <AddressBook kind="billing" token={token}/>
                </section>
            </main>
        </div>
    );
}

export default UserProfileBillingAddress;
