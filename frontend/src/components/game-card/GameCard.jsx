import {useState} from "react";
import {Link} from "react-router-dom";
import "./GameCard.css";
import {releaseYear,formatRating,igdbImage,stockStatus} from "../../utils/games.js";

/* Game card with cover, name, rating, price and add to cart button */
function GameCard({game,addToCart}){
  const [added,setAdded]=useState(false);
  const [adding,setAdding]=useState(false);

  const stock=stockStatus(game.quantity);
  const year=releaseYear(game.firstReleaseDate);
  const rating=formatRating(game.averageRating);
  const cover=igdbImage(game.imageUrl,"t_cover_big");
  const link="/product/"+game.id;

  async function handleAdd(){
    setAdding(true);
    const ok=await addToCart(game);
    setAdding(false);
    if(ok){
      //Show "Added" for a bit
      setAdded(true);
      setTimeout(()=>setAdded(false),1800);
    }
  }

  return (
    <article className="game-card">
      <Link to={link} className="game-card-cover" tabIndex={-1} aria-hidden="true">
        {cover?<img src={cover} alt="" loading="lazy"/>:<span className="game-card-nocover">No image</span>}
        {stock.level!=="in"&&<span className={"stock-badge "+stock.level}>{stock.label}</span>}
      </Link>

      <div className="game-card-body">
        <h2 className="game-card-title">
          <Link to={link}>{game.name}</Link>
        </h2>
        <p className="game-card-meta">
          {year&&<span>{year}</span>}
          {rating?<span className="game-card-rating">★ {rating}</span>:<span>No reviews</span>}
        </p>

        <div className="game-card-footer">
          <span className="game-card-price">${Number(game.price).toFixed(2)}</span>
          <button type="button" onClick={handleAdd} disabled={stock.level==="out"||adding}>
            {stock.level==="out"?"Sold out":added?"Added ✓":"Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default GameCard;
