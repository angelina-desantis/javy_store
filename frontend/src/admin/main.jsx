import React from "react";
import ReactDOM from "react-dom/client";
import {useState,useEffect} from "react";
import "../index.css";
import "./AdminLayout.css";

import AdminDashboard from "../pages/admin/dashboard/AdminDashboard";
import AdminCustomers from "../pages/admin/customers/AdminCustomers";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminGames from "../pages/admin/games/AdminGames";
import AddGame from "../pages/admin/add-game/AddGame";
import EditGame from "../pages/admin/edit-game/EditGame";
import CustomerDetails from "../pages/admin/customers/CustomerDetails";
import AdminSales from "../pages/admin/sales/AdminSales";

// CHANGE: Import backend client and saved token.
import authClient from "../api/auth/authClient.js";
import {useLocalStorage} from "../hooks/useLocalStorage.js";

function AdminApp(){
  const [page,setPage]=useState("games");
  const [selectedGame,setSelectedGame]=useState(null);
  const [selectedCustomer,setSelectedCustomer]=useState(null);
  const [token]=useLocalStorage("token",null);

  const [customers,setCustomers]=useState([
    {id:1,name:"Eric Chen",email:"eric@example.com",orders:5},
    {id:2,name:"Sarah Lee",email:"sarah@example.com",orders:3},
    {id:3,name:"Alex Wong",email:"alex@example.com",orders:2}
  ]);

  // CHANGE: Start with an empty list instead of mock games.
  const [games,setGames]=useState([]);
  const [error,setError]=useState("");

  // CHANGE: Load admin inventory from backend.
  useEffect(()=>{
  async function loadGames(){
    if(!token){
      setError("Please log in with an admin account.");
      return;
    }

    try{
      // CHANGE: Load all pages instead of only the first 100 games.
      let page=0;
      let allGames=[];
      let hasMore=true;

      while(hasMore){
        const res=await authClient.get("admin/catalog/filter",{
          params:{page:page,size:100},
          headers:{Authorization:`Bearer ${token}`}
        });

        const data=res.data.data;
        allGames=[...allGames,...data.content];

        hasMore=allGames.length<data.totalElements &&
          data.content.length>0;
        page++;
      }

      const gameList=allGames.map((item)=>({
        id:item.catalogId,
        gameId:item.gameId,
        name:item.gameName,
        platform:"N/A",
        genre:"",
        price:Number(item.price),
        stock:item.quantity,
        description:item.summary,
        isActive:item.isActive
      }));

      setGames(gameList);
      setError("");
    }catch(err){
      console.log(err);
      setError(err.response?.data?.message || "Failed to load games.");
    }
  }

  loadGames();
},[token]);

  function viewCustomer(customer){
    setSelectedCustomer(customer);
    setPage("customer-details");
  }

  function editGame(game){
    setSelectedGame(game);
    setPage("edit");
  }

  async function addGame(newGame){
  try{
    const res=await authClient.post(
      "admin/catalog",
      newGame,
      {
        headers:{Authorization:`Bearer ${token}`}
      }
    );

    if(res.data.success){
      const item=res.data.data;

      const game={
        id:item.catalogId,
        gameId:item.gameId,
        name:item.gameName,
        platform:"N/A",
        genre:"",
        price:Number(item.price),
        stock:item.quantity,
        description:item.summary,
        isActive:item.isActive
      };

      setGames([...games,game]);
      setPage("games");
      alert("Game added successfully.");
    }
  }catch(err){
    console.log(err.response?.status);
    alert(err.response?.data?.message || "Failed to add game.");
  }
}

  async function updateGame(updatedGame){
  const data={
    price:updatedGame.price,
    quantity:updatedGame.stock,
    isActive:updatedGame.isActive};
  try{
    const res=await authClient.patch(
      "admin/catalog/"+updatedGame.id,data,
      {
        headers:{Authorization:`Bearer ${token}`}
      }
    );

    if(res.data.success){setGames(games.map((game)=>game.id===updatedGame.id?updatedGame:game));
      setPage("games");
      alert("Game updated successfully.");
    }
  }catch(err){
    console.log(err);
    alert("Failed to update game.");
  }
}

  function updateCustomer(updatedCustomer){
    const newCustomers=[];

    for(let i=0;i<customers.length;i++){
      if(customers[i].id===updatedCustomer.id){
        newCustomers.push(updatedCustomer);
      }else{
        newCustomers.push(customers[i]);
      }
    }

    setCustomers(newCustomers);
    setSelectedCustomer(updatedCustomer);
  }

  return (
    <div className="admin-layout">
      <AdminSidebar page={page} setPage={setPage}/>

      {page==="games" && (
        <>
          {error!=="" && <p>{error}</p>}
          <AdminGames
            games={games}
            onAddGame={()=>setPage("add")}
            onEditGame={editGame}
          />
        </>
      )}

      {page==="add" && (
        <AddGame onBack={()=>setPage("games")} onSave={addGame}/>
      )}

      {page==="edit" && (
        <EditGame
          game={selectedGame}
          onBack={()=>setPage("games")}
          onSave={updateGame}
        />
      )}

      {page==="customers" && (
        <AdminCustomers customers={customers} onViewCustomer={viewCustomer}/>
      )}

      {page==="customer-details" && (
        <CustomerDetails
          customer={selectedCustomer}
          onBack={()=>setPage("customers")}
          onSave={updateCustomer}
        />
      )}

      {page==="sales" && <AdminSales/>}

      {page==="dashboard" && (
        <AdminDashboard games={games} customers={customers}/>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <AdminApp/>
);