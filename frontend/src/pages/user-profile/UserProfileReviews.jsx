import {useState,useEffect} from "react";
import {useAuth} from "../../hooks/auth/useAuth.js";
import authClient from "../../api/auth/authClient.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileReviews(){
    const {token}=useAuth();
    const [reviews,setReviews]=useState([]);
    const [error,setError]=useState("");

    //Keep track of the review being edited.
    const [editingId,setEditingId]=useState(null);
    const [title,setTitle]=useState("");
    const [rating,setRating]=useState("");
    const [desc,setDesc]=useState("");

    useEffect(()=>{async function loadReviews(){
            if(!token){
                return;
            }

            try{
                const res=await authClient.get("reviews/me",{
                    headers:{Authorization:`Bearer ${token}`}
                });

                setReviews(res.data.data.content);
                setError("");
            }catch(err){
                console.log(err);
                setError("Failed to load reviews.");
            }
        }

        loadReviews();
    },[token]);

    //Fill the form with the selected review.
    function editReview(review){
        setEditingId(review.reviewId);
        setTitle(review.title || "");
        setRating(String(review.rating));
        setDesc(review.description || "");
    }

    //Fill the form with the selected review.
    async function saveReview(){
        if(rating===""||!Number.isInteger(Number(rating))||Number(rating)<1||Number(rating)>5){
            alert("Please enter a rating between 1 and 5.");
            return;
        }

        if(title.length>255 || desc.length>500){
            alert("Review title or description is too long.");
            return;
        }

        const data={
            title:title.trim(),
            rating:Number(rating),
            description:desc.trim()
        };

        try{
            const res=await authClient.put("reviews/"+editingId,data,{
                headers:{Authorization:`Bearer ${token}`}
            });

            setReviews(reviews.map((review)=>
                review.reviewId===editingId?res.data.data:review
            ));

            setEditingId(null);
            alert("Review updated successfully.");
        }catch(err){
            alert("Failed to update review.");
        }
    }

    //Delete the selected review.
    async function deleteReview(reviewId){
        if(!window.confirm("Are you sure you want to delete this review?")){
            return;
        }

        try{
            await authClient.delete("reviews/"+reviewId,{
                headers:{Authorization:`Bearer ${token}`}
            });

            setReviews(reviews.filter((review)=>review.reviewId!==reviewId));
            alert("Review deleted successfully.");
        }catch(err){
            alert(err.response?.data?.message || "Failed to delete review.");
        }
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <h1>Reviews</h1>

                    {error!=="" ? (
                        <p>{error}</p>
                    ):reviews.length===0 ? (
                        <p>You have no reviews.</p>
                    ):(
                        reviews.map((review)=>(
                            <div className="review-item" key={review.reviewId}>
                                <h2>{review.catalogItem?.gameName}</h2>

                                {editingId===review.reviewId ?(
                                    <div className="form">
                                        <label>Title</label>
                                        <input type="text" value={title}onChange={(e)=>setTitle(e.target.value)}/>

                                        <label>Rating</label>
                                        <input type="text" value={rating} onChange={(e)=>setRating(e.target.value)}/>

                                        <label>Description</label>
                                        <input type="text" value={desc} onChange={(e)=>setDesc(e.target.value)}/>

                                        <button type="button" onClick={saveReview}>
                                            Save
                                        </button>

                                        <button type="button" onClick={()=>setEditingId(null)}>
                                            Cancel
                                        </button>
                                    </div>
                                ):(
                                    <>
                                        {review.title && <p>Title: {review.title}</p>}
                                        <p>Rating: {review.rating}</p>
                                        {review.description && <p>Description: {review.description}</p>}

                                        <button type="button" onClick={()=>editReview(review)}>
                                            Edit
                                        </button>

                                        <button type="button" onClick={()=>deleteReview(review.reviewId)}>
                                            Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        ))
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserProfileReviews;