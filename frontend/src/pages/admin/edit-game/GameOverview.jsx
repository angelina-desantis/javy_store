import {useState,useEffect} from "react";
import authClient from "../../../api/auth/authClient.js";
import GameDetails from "../../../components/game-details/GameDetails.jsx";

/* Shows the game above the edit form */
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
        //Still show the basic info if this fails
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
