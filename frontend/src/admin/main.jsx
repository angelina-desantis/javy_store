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
import AdminReports from "../pages/admin/reports/AdminReports";
import AdminProfile from "../pages/admin/profile/AdminProfile";
import authClient from "../api/auth/authClient.js";
import {useLocalStorage} from "../hooks/useLocalStorage.js";
import AdminOrderDetails from "../pages/admin/sales/AdminOrderDetails";
import CustomerAddresses from "../pages/admin/customers/CustomerAddresses";
import AdminAuthGuard from "../components/admin/AdminAuthGuard.jsx";
import {useModal} from "../hooks/useModal.jsx";
function AdminApp(){
  // Store the current page, selected items and backend data.
  const [page,setPage]=useState("games");
  const [selectedGame,setSelectedGame]=useState(null);
  const [selectedCustomer,setSelectedCustomer]=useState(null);
  const [token]=useLocalStorage("token",null);
  // The signed-in admin, shown at the bottom of the sidebar and on the profile page.
  const [adminUser,setAdminUser]=useLocalStorage("user",null);
  const [customers,setCustomers]=useState([]);
  const [games,setGames]=useState([]);
  const [error,setError]=useState("");
  const [selectedOrder,setSelectedOrder]=useState(null);
  // Shows save results (success or failure) in our own dialog instead of alert().
  const {modal,showMessage}=useModal();
  //Load the signed-in admin's latest name and email (the saved copy may be from an older login)
  useEffect(()=>{
    if(!token){
      return;
    }
    let ignore=false;
    authClient.get("users/me",{headers:{Authorization:`Bearer ${token}`}})
      .then((res)=>{
        if(!ignore&&res.data?.data){
          setAdminUser(res.data.data);
        }
      })
      .catch((err)=>console.log(err));
    return ()=>{
      ignore=true;
    };
  },[token,setAdminUser]);

  //Save the admin's first and last name (email can't be changed, same as for customers)
  async function updateProfile(firstName,lastName){
    try{
      const res=await authClient.put("users/me",{firstName,lastName},{
        headers:{Authorization:`Bearer ${token}`}
      });
      setAdminUser(res.data.data);
      showMessage("Profile updated","Your profile was updated successfully.");
      return true;
    }catch(err){
      console.log(err);
      showMessage("Couldn't update profile",err.response?.data?.message||"Failed to update your profile.");
      return false;
    }
  }

  //Log out: revoke the token on the backend, forget the saved session and go to the login page
  async function logout(){
    try{
      await authClient.post("auth/logout",{},{headers:{Authorization:`Bearer ${token}`}});
    }catch(err){
      // Still log out locally if the backend is unreachable or the token already expired.
      console.log(err);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("shopping_cart");
    window.location.replace("/login");
  }

  //Load all catalog games from the backend
  useEffect(()=>{async function loadGames(){
    if(!token){
      setError("Please log in with an admin account.");
      return;
    }
    try{
      let allGames=[];
      let page=0;
      let total=0;
      let received=0;
      //Get all pages of games
      do{
        const res=await authClient.get("admin/catalog/filter",{
        params:{page:page,size:100},
        headers:{Authorization:`Bearer ${token}`}
      });
      const data=res.data.data;
      received=data.content.length;
      allGames=allGames.concat(data.content);
      total=data.totalElements;
      page++;
    }while(allGames.length<total&&received>0);
      const gameList=allGames.map((item)=>({
        id:item.catalogId,
        gameId:item.gameId,
        name:item.gameName,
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

  //Load customer accounts from the backend.
  useEffect(()=>{async function loadCustomers(){
      if(!token){
        return;
      }
      try{
        let allUsers=[];
        let page=0;
        let total=0;
        let received=0;
        // Get all pages of users.
        do{
          const res=await authClient.get("users/admin",{
          params:{page:page,size:100},
          headers:{Authorization:`Bearer ${token}`}
        });

        const data=res.data.data;
        received=data.content.length;
        allUsers=allUsers.concat(data.content);
        total=data.totalElements;
        page++;
      }while(allUsers.length<total&&received>0);
        // Keep customer accounts and format their information.
        const customerList=allUsers.filter((user)=>user.role==="CUSTOMER").map((user)=>({
            id:user.id,
            name:user.firstName+" "+user.lastName,
            email:user.email
          }));
        setCustomers(customerList);
      }catch(err){
        console.log(err);
        setError(err.response?.data?.message || "Failed to load customers.");
      }
    }
    loadCustomers();
  },[token]);
  // Open the selected customer's details page
  function viewCustomer(customer){
    setSelectedCustomer(customer);
    setPage("customer-details");
  }
  function viewAddresses(customer){
    setSelectedCustomer(customer);
    setPage("customer-addresses");
  }
  // Open the edit page for the selected game
  function editGame(game){
    setSelectedGame(game);
    setPage("edit");
  }
  function viewOrder(order){
    setSelectedOrder(order);
    setPage("order-details");
  }
  // Add a new game to the catalog.
async function addGame(newGame){
  try{
    const res=await authClient.post("admin/catalog",newGame,{
        headers:{Authorization:`Bearer ${token}`}
      });

    if(res.data.success){
      const item=res.data.data;

      const game={
        id:item.catalogId,
        gameId:item.gameId,
        name:item.gameName,
        price:Number(item.price),
        stock:item.quantity,
        description:item.summary,
        isActive:item.isActive
      };

      setGames(games.concat(game));
      setPage("games");
      showMessage("Game added","Game added successfully.");
    }
  }catch(err){
    console.log(err.response?.status);
    showMessage("Couldn't add game",err.response?.data?.message || "Failed to add game.");
  }
}
  // Update a game's price stock and status.
async function updateGame(updatedGame){
  const data={
    price:updatedGame.price,
    quantity:updatedGame.stock,
    isActive:updatedGame.isActive};
  try{
    const res=await authClient.patch("admin/catalog/"+updatedGame.id,data,{
        headers:{Authorization:`Bearer ${token}`}
      });

    if(res.data.success){
      setGames(games.map((game)=>
      game.id===updatedGame.id?updatedGame:game));
      setPage("games");
      showMessage("Game updated","Game updated successfully.");
    }
  }catch(err){
    console.log(err);
    showMessage("Couldn't update game",err.response?.data?.message||"Failed to update game.");
  }
}
    //Update a customer's first and last name.
  async function updateCustomer(updatedCustomer){
    const names=updatedCustomer.name.trim().split(" ");
    const firstName=names[0];
    const lastName=names.slice(1).join(" ");

    if(!lastName){
      showMessage("Incomplete name","Please enter both first and last name.");
      return false;
    }

    try{
      const res=await authClient.put("users/admin/"+updatedCustomer.id,
        {
          firstName:firstName,
          lastName:lastName},
        {
          headers:{Authorization:`Bearer ${token}`}
        });

      if(res.data.success){
        setCustomers(customers.map((customer)=>
          customer.id===updatedCustomer.id?updatedCustomer:customer
        ));

        setSelectedCustomer(updatedCustomer);
        showMessage("Customer updated","Customer updated successfully.");
        return true;
      }

      return false;
    }catch(err){
      console.log(err);
      showMessage("Couldn't update customer",err.response?.data?.message || "Failed to update customer.");
      return false;
    }
  }

  return (
    <div className="admin-layout">
      <AdminSidebar page={page} setPage={setPage} user={adminUser} onLogout={logout}/>
      {page==="games"&& (
        <>
          {error!=="" && <p>{error}</p>}
          <AdminGames onAddGame={()=>setPage("add")} onEditGame={editGame}/>
        </>
      )}

      {page==="add" &&(<AddGame onBack={()=>setPage("games")} onSave={addGame}/>)}
      {page==="edit" &&(<EditGame game={selectedGame} onBack={()=>setPage("games")} onSave={updateGame}/>)}

      {page==="customers" &&( <AdminCustomers customers={customers} onViewCustomer={viewCustomer}/>)}
      {page==="customer-details"&&(<CustomerDetails customer={selectedCustomer} onBack={()=>setPage("customers")} onSave={updateCustomer} onViewAddresses={viewAddresses}/>)}
      {page==="customer-addresses"&&( <CustomerAddresses customer={selectedCustomer} onBack={()=>setPage("customer-details")}/>)}

      {page==="sales"&&(<AdminSales games={games} customers={customers} onViewOrder={viewOrder}/>)}
      {page==="order-details"&&(<AdminOrderDetails order={selectedOrder} token={token} onBack={()=>setPage("sales")}/>)}
      {page==="dashboard" &&(<AdminDashboard games={games} customers={customers}/>)}
      {page==="reports"&&(<AdminReports/>)}
      {page==="profile"&&(<AdminProfile user={adminUser} onSave={updateProfile}/>)}

      {modal}
    </div>
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(
  <AdminAuthGuard>
    <AdminApp/>
  </AdminAuthGuard>
);