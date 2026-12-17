import {useState,useEffect} from "react";
import authClient from "../../../api/auth/authClient.js";
import GameDetails from "../../../components/game-details/GameDetails.jsx";

/* Shows the game being edited above the Edit Game form.
   The basics come from the Games table straight away; the rest is loaded from the detailed
   catalog endpoint (GET /api/catalog/{catalogId}), which can be slower because it also asks IGDB for screenshots.

   Props:
   - game: the catalog game from the Games table ({id, name, imageUrl, firstReleaseDate, averageRating, description, ...}) */
function GameOverview({game}){
  const [details,setDetails]=useState(null);
  const [loading,setLoading]=useState(true);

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

  return (
    <GameDetails
      game={{name:game.name,imageUrl:game.imageUrl,firstReleaseDate:game.firstReleaseDate,averageRating:game.averageRating,summary:game.description}}
      details={details}
      loading={loading}
    />
  );
}

export default GameOverview;
