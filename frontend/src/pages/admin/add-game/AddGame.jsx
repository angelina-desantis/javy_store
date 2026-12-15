
import {useState} from "react";
import "./AddGame.css";

function AddGame({onBack,onSave}){
  const [gameId,setGameId]=useState("");
  const [price,setPrice]=useState("");
  const [stock,setStock]=useState("");
  const [isActive,setIsActive]=useState(true);

  function handleSave(){
    if(gameId.trim()==="" || price==="" || stock===""){
      alert("Please fill in the required fields.");
      return;
    }
    if(!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(gameId.trim())){
      alert("Please enter a valid Game ID.");
      return;
    }

    if(!/^\d{1,4}(\.\d{1,2})?$/.test(String(price)) ||
      Number(price)<=0){
      alert("Please enter a valid price.");
      return;
    }

    if(!/^\d+$/.test(String(stock))){
      alert("Please enter a valid stock quantity.");
      return;
    }

    //Send only fields supported by backend.
    onSave({
      gameId:gameId.trim(),
      price:Number(price),
      quantity:Number(stock),
      isActive:isActive
    });
  }

  return (
    <main className="add-game">
      <div className="add-game-header">
        <div>
          <h1>Add New Game</h1>
          <p>Add an existing game to your store catalog.</p>
        </div>
        <button type="button" onClick={onBack}>← Back</button>
      </div>

      <div className="add-game-form">
        <h2>Game Information</h2>

        {/*Select a game already in the database. */}
        <label>Game ID</label>
        <input
          type="text"
          placeholder="Enter existing Game UUID"
          value={gameId}
          onChange={(e)=>setGameId(e.target.value)}
        />

        <label>Price ($)</label>
        <input
          type="number"
          placeholder="0.00"
          min="0.01"
          max="9999.99"
          step="0.01"
          value={price}
          onChange={(e)=>setPrice(e.target.value)}
        />

        <label>Stock Quantity</label>
        <input
          type="number"
          placeholder="0"
          min="0"
          step="1"
          value={stock}
          onChange={(e)=>setStock(e.target.value)}
        />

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
    </main>
  );
}

export default AddGame;