import {NavLink,useLocation} from "react-router-dom";

import "./ProfileSidebar.css";

//Profile tabs
const TABS=[
    {to:"/profile_home",label:"User Information",also:["/profile"]},
    {to:"/profile_wallet",label:"Wallet"},
    {to:"/profile_billing_address",label:"Billing Address"},
    {to:"/profile_shipping",label:"Shipping Information"},
    {to:"/profile_purchase_history",label:"Purchase History"},
    {to:"/profile_wishlist",label:"Wishlist"},
    {to:"/profile_reviews",label:"Reviews"}
];

/* Profile sidebar, highlights the current tab */
function ProfileSideBar(){
    const {pathname}=useLocation();
    return (
        <aside className="profile-sidebar">
            <h2 className="profile-sidebar-title">My Account</h2>
            <nav className="profile-nav">
                {TABS.map((tab)=>(
                    <NavLink
                        key={tab.to}
                        to={tab.to}
                        className={({isActive})=>(isActive||(tab.also||[]).includes(pathname)?"active":"")}
                    >
                        {tab.label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

export default ProfileSideBar;
