import {useState} from "react";
import "./EditGame.css";

function EditGame({game,onBack,onSave}){
  const [price,setPrice]=useState(game.price);
  const [stock,setStock]=useState(game.stock);
  const [isActive,setIsActive]=useState(game.isActive);

  function handleSave(){
    if(price==="" || stock===""){
      alert("Please fill in the required fields.");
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

    // CHANGE: Save only fields supported by backend.
    onSave({
      ...game,
      price:Number(price),
      stock:Number(stock),
      isActive:isActive
    });
  }

  return (
    <main className="edit-game-page">
      <div className="edit-game-header">
        <div>
          <h1>Edit Game</h1>
          <p>Update game price, stock and status.</p>
        </div>
        <button type="button" onClick={onBack}>← Back</button>
      </div>

      <div className="edit-game-form">
        <h2>{game.name}</h2>

        <label>Price ($)</label>
        <input
          type="number"
          min="0.01"
          max="9999.99"
          step="0.01"
          value={price}
          onChange={(e)=>setPrice(e.target.value)}
        />

        <label>Stock Quantity</label>
        <input
          type="number"
          min="0"
          step="1"
          value={stock}
          onChange={(e)=>setStock(e.target.value)}
        />

        {/* CHANGE: Add product active status. */}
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
    </main>
  );
}

export default EditGame;