import {useAuth} from "../../hooks/auth/useAuth.js";
import {useParams,useNavigate,Link} from "react-router-dom";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./Product.css";
import {useState,useEffect} from "react";
import {getGameById} from "../../api/games/gameService.js";
import {useWishlist} from "../../hooks/wishlist/useWishlist.js";
import {useDialog} from "../../hooks/useDialog.js";
import {stockStatus} from "../../utils/games.js";
import GameDetails from "../../components/game-details/GameDetails.jsx";
import GameCard from "../../components/game-card/GameCard.jsx";
import ProductReviews from "./ProductReviews.jsx";

// How many similar games to suggest.
const SIMILAR_GAMES=4;

/* Product page: the game's details, price, stock and buttons, similar games, then its reviews. */
function Product({addToCart}){
    const {id}=useParams();
    const navigate=useNavigate();
    const {isAuthenticated,token}=useAuth();
    const {addEntry}=useWishlist();
    const {showMessage}=useDialog();

    const [details,setDetails]=useState(null);
    const [loading,setLoading]=useState(true);
    const [notFound,setNotFound]=useState(false);
    const [added,setAdded]=useState(false);

    useEffect(()=>{
        let ignore=false;

        async function loadGame(){
            setLoading(true);
            setNotFound(false);
            setDetails(null);
            try{
                const data=await getGameById(id,token);
                if(!ignore){
                    setDetails(data);
                }
            }catch(err){
                console.log(err);
                if(!ignore){
                    setNotFound(true);
                }
            }
            if(!ignore){
                setLoading(false);
            }
        }
        loadGame();

        return ()=>{
            ignore=true;
        };
    },[id,token]);

    // After a review is posted, quietly reload the game so its average rating is up to date.
    async function refreshRating(){
        try{
            const data=await getGameById(id,token);
            setDetails(data);
        }catch(err){
            console.log(err);
        }
    }

    // The cart only needs the catalog id.
    const game=details?{id:details.catalogId,name:details.gameName,price:Number(details.price)}:null;

    async function handleAddToCart(){
        const ok=await addToCart(game);
        if(ok){
            setAdded(true);
            setTimeout(()=>setAdded(false),1800);
        }
    }

    async function handleWishlist(){
        const result=await addEntry(game.id);
        if(result){
            navigate("/profile_wishlist");
        }else{
            showMessage("Couldn't add to wishlist","Failed to add this game to your wishlist. Please try again.");
        }
    }

    const backLink=<Link to="/" className="product-back">← Back to catalog</Link>;

    if(notFound){
        return (
            <div className="cust-layout">
                <CustTopbar/>
                <main className="product-page">
                    {backLink}
                    <div className="product-missing">
                        <h1>Game not found.</h1>
                        <p>This game may have been removed from the store.</p>
                    </div>
                </main>
            </div>
        );
    }

    const stock=stockStatus(details?.quantity);
    // Similar games come with the details, but only ones the store sells (they have a catalog id).
    const similarGames=(details?.similarGames||[]).filter((g)=>g.catalogId&&g.isActive!==false).slice(0,SIMILAR_GAMES).map((g)=>({
        id:g.catalogId,
        name:g.gameName,
        imageUrl:g.imageUrl,
        firstReleaseDate:g.firstReleaseDate,
        averageRating:g.averageRating,
        price:Number(g.price),
        quantity:g.quantity
    }));

    return (
        <div className="cust-layout">
            <CustTopbar/>

            <main className="product-page">
                {backLink}

                {loading&&!details?(
                    <p className="product-loading">Loading game...</p>
                ):(
                    <GameDetails game={{name:details.gameName}} details={details} loading={false}>
                        {/* Price, stock and buttons */}
                        <div className="product-buy">
                            <p className="product-price">${game.price.toFixed(2)}</p>
                            <p className={"product-stock "+stock.level}>
                                <span className="product-stock-dot" aria-hidden="true"/>
                                {stock.level==="low"?"Low stock: only "+details.quantity+" left":stock.label}
                            </p>

                            <div className="product-actions">
                                <button type="button" className="product-primary" onClick={handleAddToCart} disabled={stock.level==="out"}>
                                    {stock.level==="out"?"Sold out":added?"Added to cart ✓":"Add to Cart"}
                                </button>
                                {isAuthenticated&&(
                                    <button type="button" className="product-secondary" onClick={handleWishlist}>
                                        ♡ Add to Wishlist
                                    </button>
                                )}
                            </div>
                            {added&&<Link to="/shopping_cart" className="product-cart-link">View cart →</Link>}
                        </div>
                    </GameDetails>
                )}

                {similarGames.length>0&&(
                    <section className="product-section">
                        <h2>You might also like</h2>
                        <div className="product-similar">
                            {similarGames.map((g)=><GameCard key={g.id} game={g} addToCart={addToCart}/>)}
                        </div>
                    </section>
                )}

                <ProductReviews
                    catalogId={id}
                    averageRating={details?.averageRating}
                    isAuthenticated={isAuthenticated}
                    token={token}
                    onReviewPosted={refreshRating}
                />
            </main>
        </div>
    );
}
export default Product;
