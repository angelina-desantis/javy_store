import {useState} from "react";
import {Link} from "react-router-dom";
import {useWishlist} from "../../hooks/wishlist/useWishlist.js";
import {useDialog} from "../../hooks/useDialog.js";
import {igdbImage,stockStatus} from "../../utils/games.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

/* Games the customer saved for later, with Add to Cart and Remove buttons.

   Props:
   - addToCart: adds a game to the cart; resolves to true when it worked */
function UserProfileWishlist({addToCart}){
    const {showMessage}=useDialog();
    const {wishlist,loading,error,removeEntry}=useWishlist();
    // The game just added to the cart, to show "Added" on its button for a moment.
    const [addedId,setAddedId]=useState(null);

    async function removeGame(id){
        const result=await removeEntry(id);
        if(!result){
            showMessage("Couldn't remove game","Failed to remove this game from your wishlist. Please try again.");
        }
    }

    async function addGame(game){
        const ok=await addToCart({id:game.catalogId,name:game.gameName,price:Number(game.price)});
        if(ok){
            setAddedId(game.catalogId);
            setTimeout(()=>setAddedId(null),1800);
        }
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <div className="profile-header">
                        <h1>Wishlist</h1>
                        <p>Games you've saved for later.</p>
                    </div>

                    {loading?(
                        <p className="profile-muted profile-message">Loading wishlist...</p>
                    ):error?(
                        <p className="profile-muted profile-message">{error}</p>
                    ):wishlist.length===0?(
                        <div className="profile-empty">
                            <p>Your wishlist is empty.</p>
                            <Link to="/" className="profile-link">Browse the catalog</Link>
                        </div>
                    ):(
                        <div className="profile-card">
                            <div className="profile-card-header">
                                <h2>Saved Games</h2>
                                <p className="profile-muted">{wishlist.length} {wishlist.length===1?"game":"games"}</p>
                            </div>
                            <ul className="wishlist-list">
                                {wishlist.map((item)=>{
                                    const game=item.catalogItem;
                                    const cover=igdbImage(game.imageUrl,"t_cover_big");
                                    const stock=stockStatus(game.quantity);
                                    const link="/product/"+game.catalogId;
                                    return (
                                        <li className="wishlist-row" key={item.wishlistItemId}>
                                            <Link to={link} className="wishlist-cover" tabIndex={-1} aria-hidden="true">
                                                {cover?<img src={cover} alt=""/>:<span/>}
                                            </Link>
                                            <div className="wishlist-info">
                                                <Link to={link} className="wishlist-name">{game.gameName}</Link>
                                                <p className={"wishlist-stock "+stock.level}>{stock.label}</p>
                                            </div>
                                            <span className="wishlist-price">${Number(game.price).toFixed(2)}</span>
                                            <div className="wishlist-actions">
                                                <button type="button" className="profile-btn primary small" onClick={()=>addGame(game)} disabled={stock.level==="out"}>
                                                    {stock.level==="out"?"Sold out":addedId===game.catalogId?"Added ✓":"Add to Cart"}
                                                </button>
                                                <button type="button" className="profile-btn danger small" onClick={()=>removeGame(item.wishlistItemId)}>
                                                    Remove
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserProfileWishlist;
