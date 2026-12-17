import {useState} from "react";
import "./EditGame.css";
import {useModal} from "../../../hooks/useModal.jsx";
import GameOverview from "./GameOverview.jsx";

function EditGame({game,onBack,onSave}){
  const [price,setPrice]=useState(game.price);
  const [stock,setStock]=useState(game.stock);
  const [isActive,setIsActive]=useState(game.isActive);
  const {modal,showMessage}=useModal();

  function handleSave(){
    if(price==="" || stock===""){
      showMessage("Missing information","Please fill in the required fields.");
      return;
    }

    if(!Number.isFinite(Number(price))||Number(price)<=0 || Number(price)>9999.99||String(price).split(".")[1]?.length>2){
      showMessage("Invalid price","Please enter a valid price.");
      return;
    }

    if(Number(stock)<0||!Number.isInteger(Number(stock))){
      showMessage("Invalid stock quantity","Please enter a valid stock quantity.");
      return;
    }

    //Save fields supported by backend.
    onSave({
      ...game,
      price:Number(price),
      stock:Number(stock),
      isActive:isActive
    });
  }

  return (
    <main className="edit-game-page">
      <div className="edit-game-header admin-header-with-back">
        <div>
          <h1>Edit Game</h1>
          <p>Update game price, stock and status.</p>
        </div>
        <button type="button" className="admin-back-button" onClick={onBack}>← Back</button>
      </div>

      {/* The game's cover, details and screenshots (read-only) */}
      <GameOverview game={game}/>

      <div className="edit-game-form">
        <h2>Price, Stock and Status</h2>

        <label>Price ($)</label>
        <input type="number" min="0.01" max="9999.99" step="0.01" value={price} onChange={(e)=>setPrice(e.target.value)}/>

        <label>Stock Quantity</label>
        <input type="number" min="0" step="1" value={stock} onChange={(e)=>setStock(e.target.value)}/>

        {/*Add product active status. */}
        <label>Status</label>
        <select value={String(isActive)} onChange={(e)=>setIsActive(e.target.value==="true")}>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <div className="edit-game-buttons">
          <button type="button" onClick={onBack}>Cancel</button>
          <button type="button" onClick={handleSave}>Save Changes</button>
        </div>
      </div>

      {modal}
    </main>
  );
}

export default EditGame;