import {useState,useEffect} from "react";
import "./AdminGames.css";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";
import {releaseYear,formatRating} from "../../../utils/games.js";

// Number of catalog games requested from the backend per page.
const GAMES_PER_PAGE=15;

// Wait this long after the admin stops typing before searching.
const SEARCH_DELAY_MS=300;

/* Turn a catalog entry from the backend into the shape the admin pages use */
function toGame(item){
  return {
    id:item.catalogId,
    gameId:item.gameId,
    name:item.gameName,
    price:Number(item.price),
    stock:item.quantity,
    description:item.summary,
    isActive:item.isActive,
    imageUrl:item.imageUrl,
    firstReleaseDate:item.firstReleaseDate,
    averageRating:item.averageRating
  };
}

// Lists the store's catalog one page at a time, with search and stock totals.
function AdminGames({onAddGame,onEditGame}){
  const [token]=useLocalStorage("token",null);
  const [search,setSearch]=useState("");
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(0);
  const [games,setGames]=useState([]);
  const [totalPages,setTotalPages]=useState(0);
  const [totalMatches,setTotalMatches]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [stats,setStats]=useState(null);

  // Search only once the admin pauses typing, and start again from the first page.
  useEffect(()=>{
    const timer=setTimeout(()=>{
      setQuery(search.trim());
      setPage(0);
    },SEARCH_DELAY_MS);
    return ()=>clearTimeout(timer);
  },[search]);

  //Load one page of catalog games from the backend.
  useEffect(()=>{
    // Ignore a response that arrives after the search or page has changed again.
    let ignore=false;

    async function loadGames(){
      if(!token){
        setError("Please log in with an admin account.");
        setLoading(false);
        return;
      }
      setLoading(true);

      const params={page:page,size:GAMES_PER_PAGE};
      if(query!==""){
        params.gameName=query;
      }

      try{
        const res=await authClient.get("admin/catalog/filter",{
          params:params,
          headers:{Authorization:`Bearer ${token}`}
        });
        if(ignore){
          return;
        }
        const data=res.data.data;
        setGames(data.content.map(toGame));
        setTotalPages(data.totalPages);
        setTotalMatches(data.totalElements);
        setError("");
      }catch(err){
        if(ignore){
          return;
        }
        console.log(err);
        setGames([]);
        setTotalPages(0);
        setTotalMatches(0);
        setError(err.response?.data?.message||"Failed to load games.");
      }
      setLoading(false);
    }
    loadGames();

    return ()=>{
      ignore=true;
    };
  },[token,query,page]);

  //Load the stock totals for the whole catalog (only the counts are needed, so ask for 1 item each).
  useEffect(()=>{
    let ignore=false;

    async function loadStats(){
      if(!token){
        return;
      }
      const count=async(filters)=>{
        const res=await authClient.get("admin/catalog/filter",{
          params:{...filters,page:0,size:1},
          headers:{Authorization:`Bearer ${token}`}
        });
        return res.data.data.totalElements;
      };
      try{
        const [total,inStock,outOfStock]=await Promise.all([
          count({}),
          count({minQuantity:1}),
          count({maxQuantity:0})
        ]);
        if(!ignore){
          setStats({total,inStock,outOfStock});
        }
      }catch(err){
        console.log(err);
      }
    }
    loadStats();

    return ()=>{
      ignore=true;
    };
  },[token]);

  const firstShown=page*GAMES_PER_PAGE+1;
  const lastShown=page*GAMES_PER_PAGE+games.length;

  return (
    <main className="admin-games">
      <div className="games-header">
        <div>
          <h1>Game Inventory</h1>
          <p>Manage your games, prices and stock.</p>
        </div>
        <button className="add-game-btn" onClick={onAddGame}>
          + Add Game
        </button>
      </div>

      <div className="games-stats">
        <div className="games-stat-card">
          <p>Total Games</p>
          <h2>{stats?stats.total:"..."}</h2>
        </div>
        <div className="games-stat-card">
          <p>In Stock</p>
          <h2>{stats?stats.inStock:"..."}</h2>
        </div>
        <div className="games-stat-card">
          <p>Out of Stock</p>
          <h2>{stats?stats.outOfStock:"..."}</h2>
        </div>
      </div>

      <div className="games-table-box">
        <h2>All Games</h2>

        <div className="games-filters">
          <input type="text" placeholder="Search games..." value={search} onChange={(e)=>setSearch(e.target.value)}/>
        </div>

        {error!==""&&<p>{error}</p>}

        {error===""&&(
          <>
            <table className="games-table">
              <thead>
                <tr>
                  <th>Game</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              {/* Display the current page of games, one per table row. */}
              <tbody>
                {games.map((game)=>(
                  <tr key={game.id}>
                    <td>
                      <div className="game-cell">
                        {game.imageUrl?<img src={game.imageUrl} alt=""/>:<span className="game-cell-noimage"/>}
                        <div className="game-cell-info">
                          <span className="game-cell-name">{game.name}</span>
                          {releaseYear(game.firstReleaseDate)!==""&&<span className="game-cell-meta">{releaseYear(game.firstReleaseDate)}</span>}
                        </div>
                      </div>
                    </td>
                    <td>${game.price.toFixed(2)}</td>
                    <td className={game.stock===0 ? "out-stock" :"in-stock"}>
                      {game.stock}
                    </td>
                    <td>{formatRating(game.averageRating)?<>★ {formatRating(game.averageRating)}</>:<span className="game-cell-meta">No reviews</span>}</td>
                    <td>
                      <span className={game.isActive?"game-status active":"game-status inactive"}>
                        {game.isActive?"Active":"Inactive"}
                      </span>
                    </td>
                    <td><button type="button" className="edit-game" onClick={()=>onEditGame(game)}>
                      Edit
                    </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading&&games.length===0&&<p>Loading games...</p>}
            {!loading&&games.length===0&&<p>No games found.</p>}
          </>
        )}

        {error===""&&totalPages>1&&(
          <div className="games-pagination">
            <button type="button" onClick={()=>setPage(page-1)} disabled={loading||page===0}>
              Previous
            </button>
            <span>
              Page {page+1} of {totalPages}
              {games.length>0&&<> · showing {firstShown}–{lastShown} of {totalMatches}</>}
            </span>
            <button type="button" onClick={()=>setPage(page+1)} disabled={loading||page>=totalPages-1}>
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminGames;
