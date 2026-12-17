import {Link,useNavigate} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import "./CustTopbar.css";
import {useDialog} from "../../hooks/useDialog.js";

function CustTopbar() {
    const {showMessage}=useDialog();
    const navigate=useNavigate();
    const {isAuthenticated,userLogout}=useAuth();
    
    async function handleLogout(){
        const result=await userLogout();

        if(result.success){
            navigate("/");
        }else{
            showMessage("Couldn't log out",result.message || "Logout failed.");
        }
    }
    
    /* Check if the user is logged in; change top bar depending on login state */
    return (
        <aside className="cust-topbar">
            <h2 className="page-logo">
                <Link to="/">Javy Store</Link>
            </h2>


            <nav className="page-nav">

                {/* I changed to use onClick to call the navigation functions*/}
                
                <Link to="/">Catalog</Link>
                <Link to="/shopping_cart">Shopping Cart</Link>

                {/* also changed the login condition.
                    Logged-in users see Profile and Logout.
                    guests see login and register, you wrote it opposite
                    Show Profile and Logout only when logged in. */}
                {isAuthenticated ? (
                    <>
                        <Link to="/profile">Profile</Link>
                        <button type="button" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ):(
                    <Link to="/login">Login/Register</Link>
                )}

            </nav>
        </aside>
    );
}

export default CustTopbar;