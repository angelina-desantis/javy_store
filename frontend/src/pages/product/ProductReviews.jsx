import {useState,useEffect,useRef} from "react";
import authClient from "../../api/auth/authClient.js";
import {formatRating} from "../../utils/games.js";

// How many reviews to show per page.
const REVIEWS_PER_PAGE=15;

/* Five stars, filled up to the rating (1 to 5) */
function Stars({rating}){
    const value=Math.max(0,Math.min(5,Math.round(Number(rating)||0)));
    return (
        <span className="review-stars" role="img" aria-label={value+" out of 5 stars"}>
            {"★★★★★".slice(0,value)}<span className="review-stars-empty">{"★★★★★".slice(value)}</span>
        </span>
    );
}

/* "Jane D.", or "Customer" when the reviewer has no name saved */
function reviewerName(user){
    const first=(user?.firstName||"").trim();
    const initial=(user?.lastInitial||"").trim();
    if(!first){
        return "Customer";
    }
    return initial?first+" "+initial+".":first;
}

/* A game's reviews, newest first, 15 per page (GET /api/reviews/catalog/{catalogId}).

   Props:
   - catalogId: the game's catalog id
   - averageRating: the game's average rating, or null when it has no reviews
   - onWriteReview: opens the review form, or null to hide the button (e.g. for guests) */
function ProductReviews({catalogId,averageRating,onWriteReview}){
    const [page,setPage]=useState(0);
    const [shownCatalogId,setShownCatalogId]=useState(catalogId);
    const [result,setResult]=useState(null);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    const sectionRef=useRef(null);

    // Start from the first page when moving to another game.
    if(catalogId!==shownCatalogId){
        setShownCatalogId(catalogId);
        setPage(0);
        setResult(null);
    }

    useEffect(()=>{
        let ignore=false;

        async function loadReviews(){
            setLoading(true);
            try{
                const res=await authClient.get("reviews/catalog/"+catalogId,{
                    params:{page,size:REVIEWS_PER_PAGE}
                });
                if(!ignore){
                    setResult(res.data.data);
                    setError("");
                }
            }catch(err){
                if(!ignore){
                    console.log(err);
                    setError("Couldn't load reviews.");
                }
            }
            if(!ignore){
                setLoading(false);
            }
        }
        loadReviews();

        return ()=>{
            ignore=true;
        };
    },[catalogId,page]);

    function goToPage(p){
        setPage(p);
        sectionRef.current?.scrollIntoView({behavior:"smooth",block:"start"});
    }

    const reviews=result?.content||[];
    const total=result?.totalElements||0;
    const totalPages=result?.totalPages||0;
    const rating=formatRating(averageRating);

    return (
        <section className="product-section product-reviews" ref={sectionRef} aria-labelledby="reviews-title">
            <div className="product-reviews-header">
                <div>
                    <h2 id="reviews-title">Customer Reviews</h2>
                    <p className="product-reviews-summary">
                        {rating?<><Stars rating={averageRating}/> <strong>{rating}</strong> out of 5 · {total} {total===1?"review":"reviews"}</>:"No reviews yet."}
                    </p>
                </div>
                {onWriteReview&&(
                    <button type="button" className="product-secondary" onClick={onWriteReview}>Write a Review</button>
                )}
            </div>

            {error!==""&&<p className="product-reviews-message">{error}</p>}
            {error===""&&!result&&loading&&<p className="product-reviews-message">Loading reviews...</p>}
            {result&&reviews.length===0&&error===""&&(
                <p className="product-reviews-message">Be the first to review this game.</p>
            )}

            {reviews.length>0&&(
                <ul className={loading?"review-list refreshing":"review-list"}>
                    {reviews.map((review)=>(
                        <li key={review.reviewId} className="review">
                            <div className="review-top">
                                <Stars rating={review.rating}/>
                                <h3>{review.title}</h3>
                            </div>
                            <p className="review-author">{reviewerName(review.user)}</p>
                            {review.description&&<p className="review-text">{review.description}</p>}
                        </li>
                    ))}
                </ul>
            )}

            {totalPages>1&&(
                <nav className="product-reviews-pagination" aria-label="Review pages">
                    <button type="button" onClick={()=>goToPage(page-1)} disabled={page===0||loading}>← Previous</button>
                    <span>Page {page+1} of {totalPages}</span>
                    <button type="button" onClick={()=>goToPage(page+1)} disabled={page>=totalPages-1||loading}>Next →</button>
                </nav>
            )}
        </section>
    );
}

export default ProductReviews;
