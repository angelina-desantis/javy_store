import {useAuth} from "../../hooks/auth/useAuth.js";
import {useParams,useNavigate} from "react-router-dom";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./Product.css";
import {useState,useEffect} from "react";
import {getGameById} from "../../api/games/gameService.js";

function Product({games,addToCart,addToWishlist}){
    const {id}=useParams();
    const navigate=useNavigate();
    const {isAuthenticated,token}=useAuth();

    // Find the game using the URL ID.
    const [game,setGame]=useState(null);
    const [loading,setLoading]=useState(true);

    useEffect(()=>{async function loadGame(){
        setLoading(true);

        try{
            const data=await getGameById(id,token);
            setGame({
                id:data.catalogId,
                name:data.gameName,
                price:Number(data.price)
            });
        }catch(err){
            console.log(err);
            setGame(null);
        }
        setLoading(false);
    }
    loadGame();
},[id,token]);
    // Show loading msg;
    if(loading){
        return <p>Loading game...</p>;
    }
    // Show error if game not found
    if(!game){
        return (
            <div className="cust-layout">
                <CustTopbar/>
                <h1>Game not found.</h1>
                <button onClick={()=>navigate("/catalog")}>
                    Back to Catalog
                </button>
            </div>
        );
    }
    return (
    <div className="cust-layout">
        <CustTopbar/>

        <main className="product-page">
            <h1>{game.name}</h1>
            <p>Price: ${game.price.toFixed(2)}</p>

            {isAuthenticated &&(
                <>
                <button onClick={()=>navigate("/product_review")}>
                    Add a Review
                </button>
                 <button onClick={()=>{addToWishlist(game);navigate("/profile_wishlist");}}>
                    Add to Wishlist
                </button>
                </>
        )}


            <button onClick={()=>{addToCart(game);navigate("/shopping_cart");}}>
                Add to Cart
            </button>

            {/* Return to the Catalog page. */}
            <button onClick={()=>navigate("/catalog")}>
                Back to Catalog
            </button>
        </main>
    </div>
);
}
export default Product;