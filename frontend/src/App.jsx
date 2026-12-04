import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import HomePage from "./pages/homepage/HomePage";
import {Routes,Route} from "react-router-dom";
function App() {
//changed here so I can test the edit game page ,
// I replaced the oringal deafault page to this. just for testing.
  return (
      <Routes>
            <Route path="/" element={<HomePage/>}/>
            <Route path="/home" element={<HomePage/>}/>
            <Route path="/catalog" element={<h1>Catalog Page</h1>}/>
            <Route path="/shopping_cart" element={<h1>Shopping Cart Page</h1>}/>
            <Route path="/login" element={<h1>Login Page</h1>}/>
        </Routes>
    );

}

export default App
