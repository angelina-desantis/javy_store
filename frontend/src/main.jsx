import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {BrowserRouter} from "react-router-dom";
import ReactDOM from "react-dom/client";
import WishlistProvider from "./context/wishlist/WishlistProvider.jsx";
import AuthProvider from "./context/auth/AuthProvider.jsx";
import ModalProvider from "./context/modal/ModalProvider.jsx";
ReactDOM.createRoot(document.getElementById("root")).render(
    <BrowserRouter>
    <ModalProvider>
    <AuthProvider>
        <WishlistProvider>
            <App/>
        </WishlistProvider>
    </AuthProvider>
    </ModalProvider>
</BrowserRouter>
);