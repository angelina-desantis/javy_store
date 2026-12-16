import {useState} from "react";
import {useLocation,useNavigate} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import authClient from "../../api/auth/authClient.js";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./Product.css";

function ProductReview(){
    const navigate=useNavigate();
    const location=useLocation();
    const {token}=useAuth();

    //Get the selected catalog ID from Product
    const catalogId=location.state?.catalogId;

    const [rating,setRating]=useState("");
    const [desc,setDesc]=useState("");
    const [title,setTitle]=useState("");

    //Submit review to backend
    async function processForm(){
        if(!catalogId){
            alert("Game information not found.");
            return;
        }

        if(rating===""||!Number.isInteger(Number(rating))|| Number(rating)<1||Number(rating)>5){
            alert("Please enter a rating between 1 and 5.");
            return;
        }

        if(title.length>255){
            alert("Review title cannot exceed 255 characters.");
            return;
        }

        if(desc.length>500){
            alert("Description cannot exceed 500 characters.");
            return;
        }

        const data={
            title:title.trim(),
            rating:Number(rating),
            description:desc.trim(),
            catalogId:catalogId
        };

        try{
            await authClient.post("reviews",data,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });
            alert("Review created!");
            navigate("/product/"+catalogId);
        }catch(err){
            alert("Failed to create review.");
        }
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="product-page">
                <div className="form">
                    <h1>Write a Review</h1>
                    <label>Title (optional)</label>
                    <input type="text" value={title} onChange={(e)=>setTitle(e.target.value)}/>
                    <label>Rating</label>
                    <input type="text" value={rating} onChange={(e)=>setRating(e.target.value)}/>
                    <label>Description (optional)</label>
                    <input type="text" value={desc} onChange={(e)=>setDesc(e.target.value)}/>
                    <button type="button" onClick={processForm}>Submit</button>
                    <button type="button" onClick={()=>navigate(catalogId?"/product/"+catalogId:"/catalog")}>
                        Cancel
                    </button>
                </div>
            </main>
        </div>
    );
}

export default ProductReview;