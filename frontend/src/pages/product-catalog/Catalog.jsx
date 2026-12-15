import {useState,useEffect} from "react";
import {useSearchParams} from "react-router-dom";
import {getGames} from "../../api/games/gameService.js";
import SearchBar from "../../components/search/SearchBar";
import SearchResult from "../../components/search/SearchResult";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useAuth} from "../../hooks/auth/useAuth.js";
import "./Catalog.css";

export function Catalog({addToCart}){
    const {token}=useAuth();
    console.log("Catalog token exists:",!!token);
    const [searchParams]=useSearchParams();
    const initialQuery=searchParams.get("query") || "";
    const [query,setQuery]=useState(initialQuery);
    const [games,setGames]=useState([]);

    // Fetch games when the page loads.
    useEffect(()=>{async function loadGames(){
            try{
                const data=await getGames(token);
                const gameList=data.map((game)=>({
                    id:game.catalogId,
                    name:game.gameName,
                    genre:"N/A",
                    price:Number(game.price)
                }));
                setGames(gameList);
            }catch(err){
                console.log(err);
            }
        }
        loadGames();
    },[token]);

    const results=games.filter((game)=> game.name.toLowerCase().includes(query.toLowerCase()));

    useEffect(()=>{setQuery(initialQuery);
    },[initialQuery]);

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="catalog-page">
                <h1>Game Catalog</h1>
                <SearchBar query={query} setQuery={setQuery}/>
                <SearchResult results={results} addToCart={addToCart}/>
            </main>
        </div>
    );
}