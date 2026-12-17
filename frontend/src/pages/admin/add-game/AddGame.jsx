
import {useState} from "react";
import "./AddGame.css";
import {useModal} from "../../../hooks/useModal.jsx";
import GamePicker from "./GamePicker.jsx";

function AddGame({onBack,onSave}){
  // The game chosen from the library (not in the catalog yet), or null.
  const [selectedGame,setSelectedGame]=useState(null);
  const [price,setPrice]=useState("");
  const [stock,setStock]=useState("");
  const [isActive,setIsActive]=useState(true);
  const {modal,showMessage}=useModal();

  function handleSave(){
    //check if input is valid
    if(!selectedGame){
      showMessage("No game selected","Please choose the game to add.");
      return;
    }
    if(price==="" || stock===""){
      showMessage("Missing information","Please fill in the required fields.");
      return;
    }

    if(Number(price)<=0 || Number(price)>9999.99){
      showMessage("Invalid price","Please enter a valid price.");
      return;
    }

    if(Number(stock)<0||!Number.isInteger(Number(stock))){
      showMessage("Invalid stock quantity","Please enter a valid stock quantity.");
      return;
    }

    //Send only fields supported by backend.
    onSave({
      gameId:selectedGame.id,
      price:Number(price),
      quantity:Number(stock),
      isActive:isActive
    });
  }

  return (
    <main className="add-game">
      <div className="add-game-header admin-header-with-back">
        <div>
          <h1>Add New Game</h1>
          <p>Add an existing game to your store catalog.</p>
        </div>
        <button type="button" className="admin-back-button" onClick={onBack}>← Back</button>
      </div>

      <div className="add-game-form">
        <h2>Game Information</h2>
      
        {/*Choose a game from the library that is not in the catalog yet. */}
        <label>Game</label>
        <GamePicker selected={selectedGame} onSelect={setSelectedGame}/>

        <label>Price ($)</label>
        <input type="number" placeholder="0.00" min="0.01" max="9999.99" step="0.01" value={price} onChange={(e)=>setPrice(e.target.value)}/>

        <label>Stock Quantity</label>
        <input type="number" placeholder="0" min="0" step="1" value={stock} onChange={(e)=>setStock(e.target.value)}/>

        {/*Choose whether the game is available for purchase. */}
        <label>Status</label>
        <select value={String(isActive)} onChange={(e)=>setIsActive(e.target.value==="true")}>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <div className="add-game-buttons">
          <button type="button" onClick={onBack}>Cancel</button>
          <button type="button" onClick={handleSave}>Save Game</button>
        </div>
      </div>

      {modal}
    </main>
  );
}

export default AddGame;