import { useState } from "react";
import {useParams,useNavigate} from "react-router-dom";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./Product.css";

function ProductReview({games,addToReviews}) {

    const {id}=useParams();
    const navigate=useNavigate();
    const [rating, setRating] = useState("");
    const game = games.find((g)=>g.id===Number(id));

    function processForm() {
        if (rating === "") {
            alert("Please enter a rating.");
            return;
        }
        if (!rating.matches("[0-9]" || !rating.matches("[0-9]\.[0-9]"))) {
            alert("Rating is in the incorrect format. Please enter a number.");
            return;
        }
        if (Number(rating) > 5 || Number(rating) < 1) {
            alert("Rating is outside the valid range. Please enter a number between 1 and 5. Decimals are allowed.");
            return;
        }

        addToReviews(game, rating); 
        alert("Review created!");
        navigate("/product");
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>

            <main className="product-page">
                <div className="form">

                    <h1>{game.name}</h1>
                    <label>Rating</label>
                    <input type="text" value={rating} onChange={(e)=>setRating(e.target.value)}/>

                    {/* Submit review, and return to the Product page.*/}
                    <button onClick={()=>processForm()}>Submit</button>
                    {/* Return to the Product page.*/}
                    <button onClick={()=>navigate("/product")}>Cancel</button>
                </div>

            </main>
        </div>
    );
}

export default ProductReview;