import {useNavigate} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import "./CustTopbar.css";

function CustTopbar() {
    const navigate=useNavigate();
    const {isAuthenticated,userLogout}=useAuth();

    function catalog() {
        navigate("/catalog");
    }

    function shopping_cart() {
        navigate("/shopping_cart");
    }

    function login() {
        navigate("/login");
    }

  
    function profile() {
        navigate("/profile");
    }



    async function handleLogout(){
        const result=await userLogout();

        if(result.success){
            navigate("/home");
        }else{
            alert(result.message || "Logout failed.");
        }
    }
    
    /* Check if the user is logged in; change top bar depending on login state */
    return (
        <aside className="cust-topbar">
            <h2 className="page-logo">Javy Store</h2>
            <nav className="page-nav">

                {/* I changed to use onClick to call the navigation functions*/}
                
                <a onClick={catalog}>Catalog</a>
                <a onClick={shopping_cart}>Shopping Cart</a>

                {/* also changed the login condition.
                    Logged-in users see Profile and Logout.
                    guests see login and register, you wrote it opposite
                    Show Profile and Logout only when logged in. */}
                {isAuthenticated ? (
                    <>
                        <a onClick={profile}>Profile</a>
                        <a onClick={handleLogout}>Logout</a>
                    </>
                ):(
                    <a onClick={login}>Login/Register</a>
                )}

            </nav>
        </aside>
    );
}

export default CustTopbar;