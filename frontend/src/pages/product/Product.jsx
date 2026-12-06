import {useParams,useNavigate} from "react-router-dom";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./Product.css";

function Product({games,addToCart}){
    const {id}=useParams();
    const navigate=useNavigate();

    // Find the selected game using the URL ID.
    const game=games.find((g)=>g.id===Number(id));

    //Show a message if the game does not exist.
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
                <p>Genre: {game.genre}</p>
                <p>Price: ${game.price.toFixed(2)}</p>

                <button onClick={()=>{ addToCart(game);navigate("/shopping_cart");}}>Add to Cart</button>

                {/* Return to the Catalog page.*/}
                <button onClick={()=>navigate("/catalog")}> Back to Catalog</button>
            </main>
        </div>
    );
}

export default Product;