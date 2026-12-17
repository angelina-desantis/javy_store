import {useState,useEffect} from "react";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";

// Number of games listed per page in the picker.
const GAMES_PER_PAGE=8;

// Wait this long after the admin stops typing before searching.
const SEARCH_DELAY_MS=300;

/* The release year of a game, or "" if unknown */
function releaseYear(game){
  return game.firstReleaseDate?new Date(game.firstReleaseDate).getUTCFullYear():"";
}

/* Lets an admin search the game library and pick a game that is not in the catalog yet.
   Uses GET /api/admin/games/not-in-catalog.

   Props:
   - selected: the chosen game (from the backend's game search response), or null
   - onSelect: called with the chosen game, or null to choose again */
function GamePicker({selected,onSelect}){
  const [token]=useLocalStorage("token",null);
  const [search,setSearch]=useState("");
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(0);
  const [games,setGames]=useState([]);
  const [totalPages,setTotalPages]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  // Search only once the admin pauses typing, and start again from the first page.
  useEffect(()=>{
    const timer=setTimeout(()=>{
      setQuery(search.trim());
      setPage(0);
    },SEARCH_DELAY_MS);
    return ()=>clearTimeout(timer);
  },[search]);

  //Load one page of games that can still be added to the catalog.
  useEffect(()=>{
    // While a game is selected the list is hidden, so there is nothing to load.
    if(selected){
      return;
    }
    // Ignore a response that arrives after the search or page has changed again.
    let ignore=false;

    async function loadGames(){
      setLoading(true);
      const params={page:page,size:GAMES_PER_PAGE};
      if(query!==""){
        params.name=query;
      }
      try{
        const res=await authClient.get("admin/games/not-in-catalog",{
          params:params,
          headers:{Authorization:`Bearer ${token}`}
        });
        if(ignore){
          return;
        }
        setGames(res.data.data.content);
        setTotalPages(res.data.data.totalPages);
        setError("");
      }catch(err){
        if(ignore){
          return;
        }
        console.log(err);
        setGames([]);
        setTotalPages(0);
        setError(err.response?.data?.message||"Failed to load games.");
      }
      setLoading(false);
    }
    loadGames();

    return ()=>{
      ignore=true;
    };
  },[token,query,page,selected]);

  // Show the chosen game, with a way to pick a different one.
  if(selected){
    return (
      <div className="game-picker-selected">
        {selected.imageUrl&&<img src={selected.imageUrl} alt=""/>}
        <div className="game-picker-info">
          <span className="game-picker-name">{selected.name}</span>
          <span className="game-picker-meta">
            {[releaseYear(selected),(selected.platform||[]).join(", ")].filter(Boolean).join(" · ")}
          </span>
        </div>
        <button type="button" className="game-picker-change" onClick={()=>onSelect(null)}>
          Change
        </button>
      </div>
    );
  }

  return (
    <div className="game-picker">
      <input type="text" placeholder="Search games not in the catalog..." value={search} onChange={(e)=>setSearch(e.target.value)}/>

      {error!==""&&<p className="game-picker-message">{error}</p>}
      {error===""&&!loading&&games.length===0&&(
        <p className="game-picker-message">
          {query===""?"Every game in the library is already in the catalog.":"No games found that aren't already in the catalog."}
        </p>
      )}

      {games.length>0&&(
        <ul className={loading?"game-picker-list loading":"game-picker-list"}>
          {games.map((game)=>(
            <li key={game.id}>
              <button type="button" onClick={()=>onSelect(game)}>
                {game.imageUrl?<img src={game.imageUrl} alt=""/>:<span className="game-picker-noimage"/>}
                <span className="game-picker-info">
                  <span className="game-picker-name">{game.name}</span>
                  <span className="game-picker-meta">{releaseYear(game)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {loading&&games.length===0&&error===""&&<p className="game-picker-message">Loading games...</p>}

      {totalPages>1&&(
        <div className="game-picker-pagination">
          <button type="button" onClick={()=>setPage(page-1)} disabled={loading||page===0}>Previous</button>
          <span>Page {page+1} of {totalPages}</span>
          <button type="button" onClick={()=>setPage(page+1)} disabled={loading||page>=totalPages-1}>Next</button>
        </div>
      )}
    </div>
  );
}

export default GamePicker;
