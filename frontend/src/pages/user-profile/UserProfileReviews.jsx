import {useState,useEffect} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {useDialog} from "../../hooks/useDialog.js";
import authClient from "../../api/auth/authClient.js";
import {igdbImage} from "../../utils/games.js";
import ReviewForm from "../../components/review-form/ReviewForm.jsx";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import "./UserProfileReviews.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

// How many reviews to show per page.
const REVIEWS_PER_PAGE=10;

/* Five stars, filled up to the rating (1 to 5) */
function Stars({rating}){
    const value=Math.max(0,Math.min(5,Math.round(Number(rating)||0)));
    return (
        <span className="my-review-stars" role="img" aria-label={value+" out of 5 stars"}>
            {"★★★★★".slice(0,value)}<span className="my-review-stars-empty">{"★★★★★".slice(value)}</span>
        </span>
    );
}

function UserProfileReviews(){
    const {token}=useAuth();
    const {showMessage,confirm}=useDialog();
    const [result,setResult]=useState(null);
    const [page,setPage]=useState(0);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    // Changing this reloads the current page (e.g. after deleting a review).
    const [reloadKey,setReloadKey]=useState(0);

    // The review being edited, if any.
    const [editingId,setEditingId]=useState(null);

    useEffect(()=>{
        if(!token){
            return;
        }
        let ignore=false;

        async function loadReviews(){
            setLoading(true);
            try{
                const res=await authClient.get("reviews/me",{
                    params:{page,size:REVIEWS_PER_PAGE},
                    headers:{Authorization:`Bearer ${token}`}
                });
                if(!ignore){
                    const data=res.data.data;
                    // If the last review on a later page was deleted, go back a page.
                    if(data.content.length===0&&page>0){
                        setPage(page-1);
                        return;
                    }
                    setResult(data);
                    setError("");
                }
            }catch(err){
                if(!ignore){
                    console.log(err);
                    setError("Failed to load reviews.");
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
    },[token,page,reloadKey]);

    /* Save the edited review; returns true so the form closes */
    async function saveReview(reviewId,review){
        try{
            const res=await authClient.put("reviews/"+reviewId,review,{
                headers:{Authorization:`Bearer ${token}`}
            });
            setResult((prev)=>({
                ...prev,
                content:prev.content.map((r)=>(r.reviewId===reviewId?res.data.data:r))
            }));
            setEditingId(null);
            showMessage("Review updated","Your review was updated successfully.");
            return true;
        }catch(err){
            console.log(err);
            showMessage("Couldn't update review",err.response?.data?.message||"Failed to update your review. Please try again.");
            return false;
        }
    }

    async function deleteReview(review){
        const gameName=review.catalogItem?.gameName||"this game";
        const ok=await confirm({
            title:"Delete review?",
            message:"Your review of "+gameName+" will be removed. This can't be undone.",
            confirmLabel:"Delete"
        });
        if(!ok){
            return;
        }

        try{
            await authClient.delete("reviews/"+review.reviewId,{
                headers:{Authorization:`Bearer ${token}`}
            });
            setReloadKey((k)=>k+1);
            showMessage("Review deleted","Your review was deleted.");
        }catch(err){
            console.log(err);
            showMessage("Couldn't delete review",err.response?.data?.message||"Failed to delete your review. Please try again.");
        }
    }

    const reviews=result?.content||[];
    const total=result?.totalElements||0;
    const totalPages=result?.totalPages||0;

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile my-reviews">
                    <div className="profile-header">
                        <h1>Reviews</h1>
                        <p>{total>0?"You've reviewed "+total+" "+(total===1?"game":"games")+".":"Reviews you've written for games you played."}</p>
                    </div>

                    {error!==""&&<p className="my-reviews-message">{error}</p>}
                    {error===""&&!result&&loading&&<p className="my-reviews-message">Loading reviews...</p>}
                    {result&&error===""&&reviews.length===0&&(
                        <div className="my-reviews-empty">
                            <p>You haven't reviewed any games yet.</p>
                            <Link to="/">Browse the catalog</Link>
                        </div>
                    )}

                    {reviews.length>0&&(
                        <ul className={loading?"my-review-list refreshing":"my-review-list"}>
                            {reviews.map((review)=>{
                                const game=review.catalogItem;
                                const cover=igdbImage(game?.imageUrl,"t_cover_big");
                                const editing=editingId===review.reviewId;

                                return (
                                    <li key={review.reviewId} className={editing?"my-review editing":"my-review"}>
                                        <Link to={"/product/"+game?.catalogId} className="my-review-cover" tabIndex={-1} aria-hidden="true">
                                            {cover?<img src={cover} alt=""/>:<span/>}
                                        </Link>

                                        <div className="my-review-body">
                                            <div className="my-review-top">
                                                <h2><Link to={"/product/"+game?.catalogId}>{game?.gameName||"Game"}</Link></h2>
                                                {!editing&&(
                                                    <div className="my-review-actions">
                                                        <button type="button" onClick={()=>setEditingId(review.reviewId)}>Edit</button>
                                                        <button type="button" className="danger" onClick={()=>deleteReview(review)}>Delete</button>
                                                    </div>
                                                )}
                                            </div>

                                            {editing?(
                                                <ReviewForm
                                                    initial={review}
                                                    submitLabel="Save Changes"
                                                    onSubmit={(data)=>saveReview(review.reviewId,data)}
                                                    onCancel={()=>setEditingId(null)}
                                                />
                                            ):(
                                                <>
                                                    <div className="my-review-rating">
                                                        <Stars rating={review.rating}/>
                                                        {review.title&&<h3>{review.title}</h3>}
                                                    </div>
                                                    {review.description?(
                                                        <p className="my-review-text">{review.description}</p>
                                                    ):(
                                                        <p className="my-review-text muted">No written review.</p>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    {totalPages>1&&(
                        <nav className="my-reviews-pagination" aria-label="Review pages">
                            <button type="button" onClick={()=>setPage(page-1)} disabled={page===0||loading}>← Previous</button>
                            <span>Page {page+1} of {totalPages}</span>
                            <button type="button" onClick={()=>setPage(page+1)} disabled={page>=totalPages-1||loading}>Next →</button>
                        </nav>
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserProfileReviews;
