import {useState} from "react";
import "./GameDetails.css";
import {releaseYear,formatRating,igdbImage} from "../../utils/games.js";
import ImageCarousel from "../carousel/ImageCarousel.jsx";

// How many screenshots to show in the strip.
const MAX_SCREENSHOTS=6;

/* Names from a list of genres/platforms/themes, sorted alphabetically */
function names(items){
  return (items||[]).map((item)=>item.name).sort((a,b)=>a.localeCompare(b));
}

/* Card showing a game: cover, name, release year, platforms, rating, genre and theme tags, summary,
   and screenshots that open in a slideshow. Used by the admin Edit Game page and the customer product page.
   It loads nothing itself: the page passes what it already has and the detailed response when it arrives.

   Props:
   - game: basics shown straight away {name, imageUrl, firstReleaseDate, averageRating, summary}
   - details: the detailed catalog response (GET /api/catalog/{catalogId}), or null while loading or if it failed
   - loading: true while the details are loading
   - children: extra content under the summary, e.g. price and Add to Cart on the product page */
function GameDetails({game,details,loading,children}){
  // Index of the screenshot open in the slideshow, or null when it is closed.
  const [openScreenshot,setOpenScreenshot]=useState(null);

  // Prefer the detailed response, falling back to the basics.
  // Ask IGDB for a larger cover than the small one stored in the database.
  const name=details?.gameName??game.name;
  const imageUrl=igdbImage(details?.imageUrl??game.imageUrl,"t_cover_big");
  const year=releaseYear(details?.firstReleaseDate??game.firstReleaseDate);
  const rating=formatRating(details?details.averageRating:game.averageRating);
  const summary=details?.summary??game.summary;
  const platforms=names(details?.platforms);
  const genres=names(details?.genres);
  const themes=names(details?.themes);
  const screenshots=(details?.screenshots||[]).slice(0,MAX_SCREENSHOTS);

  return (
    <section className="game-overview">
      <div className="game-overview-main">
        {imageUrl?<img className="game-overview-cover" src={imageUrl} alt={name+" cover"}/>:<div className="game-overview-cover"/>}

        <div className="game-overview-info">
          <h2>{name}</h2>
          <p className="game-overview-meta">
            {[year,platforms.join(", ")].filter(Boolean).join(" · ")||(loading?"Loading details...":"")}
          </p>

          <p className="game-overview-rating">
            {rating?<>★ {rating} <span>average rating</span></>:<span>No reviews yet</span>}
          </p>

          {(genres.length>0||themes.length>0)&&(
            <div className="game-overview-tags">
              {genres.map((tag)=><span key={"genre-"+tag} className="game-tag">{tag}</span>)}
              {themes.map((tag)=><span key={"theme-"+tag} className="game-tag theme">{tag}</span>)}
            </div>
          )}

          {summary&&<p className="game-overview-summary">{summary}</p>}

          {children}
        </div>
      </div>

      {screenshots.length>0&&(
        <div className="game-overview-screenshots">
          {screenshots.map((url,i)=>(
            <button key={url} type="button" onClick={()=>setOpenScreenshot(i)} aria-label={"View screenshot "+(i+1)+" of "+screenshots.length}>
              <img src={igdbImage(url,"t_screenshot_med")} alt={name+" screenshot"} loading="lazy"/>
            </button>
          ))}
        </div>
      )}

      {/* Slideshow of the full-size screenshots */}
      {openScreenshot!==null&&(
        <ImageCarousel
          images={screenshots.map((url,i)=>({src:igdbImage(url,"t_1080p"),alt:name+" screenshot "+(i+1)}))}
          startIndex={openScreenshot}
          onClose={()=>setOpenScreenshot(null)}
        />
      )}
    </section>
  );
}

export default GameDetails;
