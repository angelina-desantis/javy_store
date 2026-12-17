import {useState,useEffect} from "react";
import authClient from "../../../api/auth/authClient.js";
import {releaseYear,formatRating,igdbImage} from "../../../utils/games.js";
import ImageCarousel from "../../../components/carousel/ImageCarousel.jsx";

// How many screenshots to show in the strip.
const MAX_SCREENSHOTS=6;

/* Names from a list of genres/platforms/themes, sorted alphabetically */
function names(items){
  return (items||[]).map((item)=>item.name).sort((a,b)=>a.localeCompare(b));
}

/* Shows the game being edited: cover, release year, platforms, genres, themes, rating, summary and screenshots.
   The basics come from the Games table straight away; the rest is loaded from the detailed
   catalog endpoint (GET /api/catalog/{catalogId}), which can be slower because it also asks IGDB for screenshots.

   Props:
   - game: the catalog game from the Games table ({id, name, imageUrl, firstReleaseDate, averageRating, description, ...}) */
function GameOverview({game}){
  const [details,setDetails]=useState(null);
  const [loading,setLoading]=useState(true);
  // Index of the screenshot open in the slideshow, or null when it is closed.
  const [openScreenshot,setOpenScreenshot]=useState(null);

  useEffect(()=>{
    let ignore=false;

    async function loadDetails(){
      try{
        const res=await authClient.get("catalog/"+game.id);
        if(!ignore){
          setDetails(res.data.data);
        }
      }catch(err){
        // The basics from the Games table are still shown if the details can't be loaded.
        console.log(err);
      }
      if(!ignore){
        setLoading(false);
      }
    }
    loadDetails();

    return ()=>{
      ignore=true;
    };
  },[game.id]);

  // Prefer the detailed response, falling back to what the Games table already had.
  // Ask IGDB for a larger cover than the small one stored in the database.
  const imageUrl=igdbImage(details?.imageUrl??game.imageUrl,"t_cover_big");
  const year=releaseYear(details?.firstReleaseDate??game.firstReleaseDate);
  const rating=formatRating(details?details.averageRating:game.averageRating);
  const summary=details?.summary??game.description;
  const platforms=names(details?.platforms);
  const genres=names(details?.genres);
  const themes=names(details?.themes);
  const screenshots=(details?.screenshots||[]).slice(0,MAX_SCREENSHOTS);

  return (
    <section className="game-overview">
      <div className="game-overview-main">
        {imageUrl?<img className="game-overview-cover" src={imageUrl} alt={game.name+" cover"}/>:<div className="game-overview-cover"/>}

        <div className="game-overview-info">
          <h2>{game.name}</h2>
          <p className="game-overview-meta">
            {[year,platforms.join(", ")].filter(Boolean).join(" · ")||(loading?"Loading details...":"")}
          </p>

          <p className="game-overview-rating">
            {rating?<>★ {rating} <span>average rating</span></>:<span>No reviews yet</span>}
          </p>

          {(genres.length>0||themes.length>0)&&(
            <div className="game-overview-tags">
              {genres.map((name)=><span key={"genre-"+name} className="game-tag">{name}</span>)}
              {themes.map((name)=><span key={"theme-"+name} className="game-tag theme">{name}</span>)}
            </div>
          )}

          {summary&&<p className="game-overview-summary">{summary}</p>}
        </div>
      </div>

      {screenshots.length>0&&(
        <div className="game-overview-screenshots">
          {screenshots.map((url,i)=>(
            <button key={url} type="button" onClick={()=>setOpenScreenshot(i)} aria-label={"View screenshot "+(i+1)+" of "+screenshots.length}>
              <img src={igdbImage(url,"t_screenshot_med")} alt={game.name+" screenshot"} loading="lazy"/>
            </button>
          ))}
        </div>
      )}

      {/* Slideshow of the full-size screenshots */}
      {openScreenshot!==null&&(
        <ImageCarousel
          images={screenshots.map((url,i)=>({src:igdbImage(url,"t_1080p"),alt:game.name+" screenshot "+(i+1)}))}
          startIndex={openScreenshot}
          onClose={()=>setOpenScreenshot(null)}
        />
      )}
    </section>
  );
}

export default GameOverview;
