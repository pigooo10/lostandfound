import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";
import "./bootstrap";

import Login from "./pages/Login";
import FoundItems from "./pages/FoundItems";
import LostItems from "./pages/LostItems";
import ActivityLog from "./pages/ActivityLog";

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function App(){

  const path = window.location.pathname;

  // ==================================================
  // AUTH GUARD
  // Cek token di localStorage, set axios header, dan
  // redirect ke /login jika belum ada token.
  // ==================================================
  const token = localStorage.getItem("auth_token");

  // Set Authorization header untuk semua request axios
  if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  // Axios Interceptor untuk otomatis logout (clear token) jika API mengembalikan 401 Unauthorized (Expired)
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          // Token expired atau tidak valid
          if (localStorage.getItem("auth_token")) {
            localStorage.removeItem("auth_token");
            localStorage.removeItem("auth_user");
            alert("Sesi login Anda telah berakhir (1 Jam). Silakan login kembali.");
            window.location.href = "/login";
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  // Jika sudah login tapi buka /login atau / → arahkan ke /found-items
  if (token && (path === "/login" || path === "/")) {
    window.location.href = "/found-items";
    return null;
  }

  // Jika belum login dan mengakses halaman yang butuh login, arahkan ke login
  if (!token && path !== "/login" && path !== "/") {
    window.location.href = "/login";
    return null;
  }

  /* RUTING HALAMAN */
  if (path === "/login" || (!token && path === "/")) {
    return <Login/>
  }

  if (path === "/lost-items") {
    return <LostItems/>
  }

  if (path === "/log") {
    return <ActivityLog/>
  }

  if (path === "/found-items") {
    return <FoundItems/>
  }

  /* DEFAULT 404 atau Fallback jika token ada */
  if (token) {
     return <FoundItems/>
  }

  return <Login/>
}

ReactDOM.createRoot(document.getElementById("app")).render(<App />);
