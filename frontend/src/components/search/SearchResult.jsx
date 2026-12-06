import {useNavigate} from "react-router-dom";
function SearchResult({results,addToCart}){
    const navigate=useNavigate();
    return (
        <div className="game-list">
            {results.length===0 ? (<p>No games found.</p>
            ):(
                results.map((game)=>(
                    <div className="game-card" key={game.id}>
                        <h2 className="game-title"><a href={"/product/"+game.id}>{game.name}</a></h2>
                        <p>Genre: {game.genre}</p>
                        <p>Price: ${game.price.toFixed(2)}</p>
                        <button type="button" onClick={()=>{addToCart(game);navigate("/shopping_cart");}}>Add to Cart</button>
                    </div>
                )))}
        </div>
    );
}

export default SearchResult;