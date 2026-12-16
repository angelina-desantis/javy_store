import {useNavigate} from "react-router-dom";


/**
 *It receives the search results and the addToCart function from its parent component
 *If no games are found, it displays a No games found message.Otherwise,it displays each game's name and price
 *Also Add a feature when u click on the game name, it will navigate to the product page of that game
 *They can also click the Add to add the selected game to their shopping cart and navigate to the shopping cart page automatically
 */
function SearchResult({results,addToCart}){
    const navigate=useNavigate();
    return (
        <div className="game-list">
            {results.length===0 ? (
                <p>No games found.</p>
            ):(
                results.map((game)=>(
                    <div className="game-card" key={game.id}>
                        <h2 className="game-title">
                            <a href={"/product/"+game.id}>{game.name}</a>
                        </h2>
                        <p>Price: ${game.price.toFixed(2)}</p>
                        <button type="button" onClick={()=>{addToCart(game);
                            navigate("/shopping_cart");}}>
                            Add to Cart
                        </button>
                    </div>
                )))}
        </div>
    );
}

export default SearchResult;