import {useState,useId} from "react";
import "./ReviewForm.css";

// Limits enforced by the backend.
const TITLE_MAX=255;
const DESCRIPTION_MAX=500;
const RATING_WORDS=["","Poor","Fair","Good","Great","Excellent"];

/* Five clickable stars for choosing a rating from 1 to 5 (a radio group, so arrow keys work too) */
function StarRatingInput({value,onChange,name,labelledBy}){
    const [hover,setHover]=useState(0);
    const shown=hover||value;

    return (
        <div className="star-input" role="radiogroup" aria-labelledby={labelledBy} onMouseLeave={()=>setHover(0)}>
            {[1,2,3,4,5].map((star)=>(
                <label key={star} className={star<=shown?"star-input-star filled":"star-input-star"} onMouseEnter={()=>setHover(star)}>
                    <input
                        type="radio"
                        name={name}
                        value={star}
                        checked={value===star}
                        onChange={()=>onChange(star)}
                        aria-label={star+" star"+(star===1?"":"s")+" ("+RATING_WORDS[star]+")"}
                    />
                    <span aria-hidden="true">★</span>
                </label>
            ))}
            <span className="star-input-word" aria-hidden="true">{shown?RATING_WORDS[shown]:"Choose a rating"}</span>
        </div>
    );
}

/* Form for writing or editing a review: star rating (required), title and description (optional).

   Props:
   - initial: {title, rating, description} to start from when editing
   - submitLabel: e.g. "Post Review" or "Save Changes"
   - onSubmit: called with {title, rating, description}; resolves to true when saved (the form keeps its values otherwise)
   - onCancel: closes the form */
function ReviewForm({initial,submitLabel="Post Review",onSubmit,onCancel}){
    const id=useId();
    const [rating,setRating]=useState(Number(initial?.rating)||0);
    const [title,setTitle]=useState(initial?.title||"");
    const [description,setDescription]=useState(initial?.description||"");
    const [ratingError,setRatingError]=useState(false);
    const [saving,setSaving]=useState(false);

    async function handleSubmit(e){
        e.preventDefault();
        if(rating<1||rating>5){
            setRatingError(true);
            return;
        }
        setSaving(true);
        await onSubmit({title:title.trim(),rating,description:description.trim()});
        setSaving(false);
    }

    return (
        <form className="review-form" onSubmit={handleSubmit} noValidate>
            <div className="review-form-field">
                <span className="review-form-label" id={id+"-rating"}>Your rating <span className="review-form-required">*</span></span>
                <StarRatingInput
                    value={rating}
                    onChange={(value)=>{setRating(value);setRatingError(false);}}
                    name={id+"-stars"}
                    labelledBy={id+"-rating"}
                />
                {ratingError&&<p className="review-form-error" role="alert">Please choose a rating from 1 to 5 stars.</p>}
            </div>

            <label className="review-form-field">
                <span className="review-form-label">Title <span className="review-form-optional">(optional)</span></span>
                <input
                    type="text"
                    value={title}
                    maxLength={TITLE_MAX}
                    placeholder="Sum up your review in a few words"
                    onChange={(e)=>setTitle(e.target.value)}
                />
            </label>

            <label className="review-form-field">
                <span className="review-form-label">Review <span className="review-form-optional">(optional)</span></span>
                <textarea
                    rows={5}
                    value={description}
                    maxLength={DESCRIPTION_MAX}
                    placeholder="What did you like or dislike? Who would you recommend it to?"
                    onChange={(e)=>setDescription(e.target.value)}
                />
                <span className="review-form-count">{description.length}/{DESCRIPTION_MAX}</span>
            </label>

            <div className="review-form-buttons">
                <button type="button" className="review-form-cancel" onClick={onCancel} disabled={saving}>Cancel</button>
                <button type="submit" className="review-form-submit" disabled={saving}>{saving?"Saving...":submitLabel}</button>
            </div>
        </form>
    );
}

export default ReviewForm;
