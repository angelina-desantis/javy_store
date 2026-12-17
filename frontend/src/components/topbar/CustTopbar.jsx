import {Link,useNavigate,useLocation} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import "./CustTopbar.css";
import {useDialog} from "../../hooks/useDialog.js";

/* Find which tab the page is under */
function currentTab(pathname){
    if(pathname==="/"||pathname.startsWith("/product")){
        return "catalog";
    }
    if(pathname.startsWith("/shopping_cart")||pathname.startsWith("/checkout")){
        return "cart";
    }
    if(pathname.startsWith("/profile")){
        return "profile";
    }
    if(pathname.startsWith("/login")||pathname.startsWith("/registration")){
        return "login";
    }
    return "";
}

/* Top bar for the store */
function CustTopbar() {
    const {showMessage}=useDialog();
    const navigate=useNavigate();
    const {pathname}=useLocation();
    const {isAuthenticated,userLogout}=useAuth();
    const tab=currentTab(pathname);

    async function handleLogout(){
        const result=await userLogout();

        if(result.success){
            navigate("/");
        }else{
            showMessage("Couldn't log out",result.message || "Logout failed.");
        }
    }

    /* Highlight the current tab */
    function tabProps(name){
        return tab===name?{className:"active","aria-current":"page"}:{};
    }

    return (
        <header className="cust-topbar">
            <Link to="/" className="page-logo">Javy Store</Link>

            <nav className="page-nav" aria-label="Main">
                <Link to="/" {...tabProps("catalog")}>Catalog</Link>
                <Link to="/shopping_cart" {...tabProps("cart")}>Shopping Cart</Link>

                {isAuthenticated ? (
                    <>
                        <Link to="/profile" {...tabProps("profile")}>Profile</Link>
                        <button type="button" className="page-nav-logout" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ):(
                    <Link to="/login" {...tabProps("login")}>Login/Register</Link>
                )}
            </nav>
        </header>
    );
}

export default CustTopbar;
