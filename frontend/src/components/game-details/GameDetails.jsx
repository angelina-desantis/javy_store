import {useState} from "react";
import "./GameDetails.css";
import {releaseYear,formatRating,igdbImage} from "../../utils/games.js";
import ImageCarousel from "../carousel/ImageCarousel.jsx";

//Number of screenshots to show
const MAX_SCREENSHOTS=6;

/* Get the names sorted */
function names(items){
  return (items||[]).map((item)=>item.name).sort((a,b)=>a.localeCompare(b));
}

/* Shows a game's details and screenshots */
function GameDetails({game,details,loading,children}){
  //Which screenshot is open, null if closed
  const [openScreenshot,setOpenScreenshot]=useState(null);

  //Use the details if they loaded
  //Get a bigger cover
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

      {/* Screenshot slideshow */}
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
