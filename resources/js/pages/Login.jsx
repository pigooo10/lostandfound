import React, { useState, useEffect } from "react";
import bg from "../../images/kursi.png";
import axios from "axios";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login(){

const [stats, setStats] = useState({
  total_items: 0,
  unclaimed: 0,
  claimed: 0
});

const [showPassword, setShowPassword] = useState(false);
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

useEffect(() => {
  fetchStats();
}, []);

const fetchStats = () => {
  axios.get("/api/statistics")
    .then(res => {
      setStats(res.data);
    })
    .catch(err => console.log(err));
};

const handleLogin = (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  axios.post("/api/login", { username, password })
    .then(res => {
      localStorage.setItem("auth_token", res.data.token);
      localStorage.setItem("auth_user", JSON.stringify(res.data.user));
      axios.defaults.headers.common["Authorization"] = `Bearer ${res.data.token}`;
      window.location.href = "/";
    })
    .catch(err => {
      setLoading(false);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Terjadi kesalahan. Coba lagi.");
      }
    });
};

return(

<>

<style>{`
  .login-input::placeholder {
    color: rgba(255, 255, 255, 0.8) !important;
  }
  .login-input::-webkit-input-placeholder {
    color: rgba(255, 255, 255, 0.8) !important;
  }
  .login-input:-moz-placeholder {
    color: rgba(255, 255, 255, 0.8) !important;
  }
  .login-input::-moz-placeholder {
    color: rgba(255, 255, 255, 0.8) !important;
  }
`}</style>

<div
style={{
minHeight:"100vh",
backgroundImage:`linear-gradient(rgba(10, 15, 30, 0.8), rgba(10, 15, 30, 0.85)), url(${bg})`,
backgroundSize:"cover",
backgroundPosition:"center",
backgroundAttachment: "fixed",
display:"flex",
alignItems:"center",
justifyContent:"center",
position: "relative",
overflow: "hidden"
}}
>

{/* Decorative Elements */}
<div style={{ position: "absolute", top: "-10%", left: "-5%", width: "50vw", height: "50vw", background: "radial-gradient(circle, rgba(250,202,6,0.1) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0 }}></div>
<div style={{ position: "absolute", bottom: "-10%", right: "10%", width: "50vw", height: "50vw", background: "radial-gradient(circle, rgba(11,190,245,0.1) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0 }}></div>

<div className="container" style={{ position: "relative", zIndex: 1 }}>

<div className="row align-items-center justify-content-between">

{/* TEXT SECTION */}

<div className="col-lg-6 col-md-6 text-white pe-lg-5 mb-5 mb-md-0">

<img
src="/images/logocititrans.png"
alt="Cititrans"
style={{
height:"100px",
marginBottom:"30px",
display:"block",
filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.3))"
}}
/>

<div style={{ display: "inline-block", padding: "6px 16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "30px", fontSize: "12px", fontWeight: "600", letterSpacing: "1.5px", color: "#faca06", marginBottom: "25px", textTransform: "uppercase" }}>
  Internal Portal
</div>

<h1
style={{
fontWeight:"800",
fontSize:"clamp(42px, 5vw, 60px)",
lineHeight:"1.1",
letterSpacing:"-1px",
marginBottom:"24px",
textShadow: "0 10px 30px rgba(0,0,0,0.5)"
}}
>
  Manage <span style={{ color: "transparent", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundImage: "linear-gradient(135deg, #faca06 0%, #ff6b35 100%)" }}>Lost & Found</span> Items Seamlessly.
</h1>

<p
style={{
fontSize:"18px",
opacity:"0.8",
maxWidth:"500px",
lineHeight:"1.6",
marginBottom:"45px",
fontWeight: "300"
}}
>
Empowering Cititrans staff to quickly track, manage, and resolve customer lost item claims with real-time accuracy and ease.
</p>

{/* STAT CARDS */}
<div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>

  {/* Stat 1 */}
  <div style={{
    flex: "1 1 130px",
    background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
    backdropFilter: "blur(20px)",
    borderRadius: "20px",
    padding: "24px 20px",
    border: "1px solid rgba(255,255,255,0.08)",
    borderLeft: "4px solid #0bbef5",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    boxShadow: "0 15px 35px rgba(0,0,0,0.2)"
  }}
  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-8px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 25px 45px rgba(11, 190, 245, 0.15)"; }}
  onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "0 15px 35px rgba(0,0,0,0.2)"; }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#0bbef5", boxShadow: "0 0 10px #0bbef5" }}></div>
        <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "1.5px", fontWeight:"600" }}>Total Items</div>
    </div>
    <div style={{ fontSize: "40px", fontWeight: "800", color: "#fff", lineHeight:"1", letterSpacing: "-1px" }}>{stats.total_items}</div>
  </div>

  {/* Stat 2 */}
  <div style={{
    flex: "1 1 130px",
    background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
    backdropFilter: "blur(20px)",
    borderRadius: "20px",
    padding: "24px 20px",
    border: "1px solid rgba(255,255,255,0.08)",
    borderLeft: "4px solid #f59e0b",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    boxShadow: "0 15px 35px rgba(0,0,0,0.2)"
  }}
  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-8px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 25px 45px rgba(245, 158, 11, 0.15)"; }}
  onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "0 15px 35px rgba(0,0,0,0.2)"; }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b", boxShadow: "0 0 10px #f59e0b" }}></div>
        <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "1.5px", fontWeight:"600" }}>Unclaimed</div>
    </div>
    <div style={{ fontSize: "40px", fontWeight: "800", color: "#fff", lineHeight:"1", letterSpacing: "-1px" }}>{stats.unclaimed}</div>
  </div>

  {/* Stat 3 */}
  <div style={{
    flex: "1 1 130px",
    background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
    backdropFilter: "blur(20px)",
    borderRadius: "20px",
    padding: "24px 20px",
    border: "1px solid rgba(255,255,255,0.08)",
    borderLeft: "4px solid #22c55e",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    boxShadow: "0 15px 35px rgba(0,0,0,0.2)"
  }}
  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-8px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 25px 45px rgba(34, 197, 94, 0.15)"; }}
  onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "0 15px 35px rgba(0,0,0,0.2)"; }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 10px #22c55e" }}></div>
        <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "1.5px", fontWeight:"600" }}>Resolved</div>
    </div>
    <div style={{ fontSize: "40px", fontWeight: "800", color: "#fff", lineHeight:"1", letterSpacing: "-1px" }}>{stats.claimed}</div>
  </div>

</div>

</div>

{/* LOGIN CARD */}

<div className="col-lg-5 col-md-6 d-flex justify-content-lg-end justify-content-center">

<div
style={{
width:"500px",
padding:"60px",
borderRadius:"28px",
background:"rgba(20, 25, 45, 0.75)",
backdropFilter:"blur(30px)",
WebkitBackdropFilter:"blur(30px)",
border:"1px solid rgba(255,255,255,0.15)",
boxShadow:"0 25px 60px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.1)",
color:"#fff"
}}
>

<h2
style={{
textAlign:"center",
marginBottom:"40px",
fontWeight:"800",
fontSize:"42px",
background:"linear-gradient(135deg, #faca06 0%, #ff6b35 100%)",
WebkitBackgroundClip:"text",
WebkitTextFillColor:"transparent",
backgroundClip:"text"
}}
>
Login
</h2>

<div style={{height:"1px", background:"linear-gradient(90deg, transparent, rgba(250,202,6,0.5), transparent)", marginBottom:"40px"}}></div>

{/* ERROR MESSAGE */}
{error && (
  <div style={{
    background:"rgba(239,68,68,0.15)",
    border:"1px solid rgba(239,68,68,0.4)",
    borderRadius:"10px",
    padding:"12px 16px",
    marginBottom:"24px",
    color:"#fca5a5",
    fontSize:"13px",
    textAlign:"center"
  }}>
    ⚠️ {error}
  </div>
)}

<form onSubmit={handleLogin}>

{/* USERNAME */}

<div className="mb-5">

<label style={{
fontSize:"12px",
opacity:"0.9",
fontWeight:"600",
textTransform:"uppercase",
letterSpacing:"1px",
marginBottom:"12px",
display:"block"
}}>
Username
</label>

<input
type="text"
className="form-control login-input"
placeholder="Type your username"
value={username}
onChange={(e) => setUsername(e.target.value)}
required
style={{
background:"rgba(255, 255, 255, 0.08)",
border:"1px solid rgba(255,255,255,0.15)",
color:"#fff",
padding:"14px 18px",
borderRadius:"12px",
fontSize:"14px",
transition:"all 0.3s ease",
outline:"none"
}}
onFocus={(e) => {
  e.target.style.background = "rgba(255,255,255,0.12)";
  e.target.style.borderColor = "rgba(250,202,6,0.5)";
  e.target.style.boxShadow = "0 0 20px rgba(250,202,6,0.2)";
}}
onBlur={(e) => {
  e.target.style.background = "rgba(255,255,255,0.08)";
  e.target.style.borderColor = "rgba(255,255,255,0.15)";
  e.target.style.boxShadow = "none";
}}
/>

</div>

{/* PASSWORD */}

<div className="mb-5">

<label style={{
fontSize:"12px",
opacity:"0.9",
fontWeight:"600",
textTransform:"uppercase",
letterSpacing:"1px",
marginBottom:"12px",
display:"block"
}}>
Password
</label>

<div style={{position:"relative"}}>
<input
type={showPassword ? "text" : "password"}
className="form-control login-input"
placeholder="Type your password"
value={password}
onChange={(e) => setPassword(e.target.value)}
required
style={{
background:"rgba(255,255,255,0.08)",
border:"1px solid rgba(255,255,255,0.15)",
color:"#fff",
padding:"14px 18px",
paddingRight:"45px",
borderRadius:"12px",
fontSize:"14px",
transition:"all 0.3s ease",
outline:"none"
}}
onFocus={(e) => {
  e.target.style.background = "rgba(255,255,255,0.12)";
  e.target.style.borderColor = "rgba(250,202,6,0.5)";
  e.target.style.boxShadow = "0 0 20px rgba(250,202,6,0.2)";
}}
onBlur={(e) => {
  e.target.style.background = "rgba(255,255,255,0.08)";
  e.target.style.borderColor = "rgba(255,255,255,0.15)";
  e.target.style.boxShadow = "none";
}}
/>
<button
type="button"
onClick={() => setShowPassword(!showPassword)}
style={{
position:"absolute",
right:"14px",
top:"50%",
transform:"translateY(-50%)",
background:"none",
border:"none",
color:"rgba(250,202,6,0.7)",
cursor:"pointer",
fontSize:"18px",
transition:"color 0.2s",
padding:"0"
}}
onMouseEnter={(e) => e.target.style.color = "rgba(250,202,6,1)"}
onMouseLeave={(e) => e.target.style.color = "rgba(250,202,6,0.7)"}
>
{showPassword ? <FaEyeSlash /> : <FaEye />}
</button>
</div>

</div>

<div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"40px"}}>
<label style={{fontSize:"13px", color:"rgba(255,255,255,0.7)", display:"flex", alignItems:"center", gap:"8px", cursor:"pointer"}}>
<input type="checkbox" style={{cursor:"pointer"}} /> Ingat saya
</label>
</div>

{/* BUTTON */}

<button
type="submit"
disabled={loading}
style={{
width:"100%",
padding:"14px 24px",
background: loading ? "rgba(250,202,6,0.5)" : "linear-gradient(135deg, #faca06 0%, #ff6b35 100%)",
border:"none",
color:"#000",
borderRadius:"12px",
fontWeight:"700",
fontSize:"15px",
cursor: loading ? "not-allowed" : "pointer",
transition:"all 0.3s ease",
textTransform:"uppercase",
letterSpacing:"1px",
boxShadow:"0 10px 30px rgba(250,202,6,0.3)",
marginBottom:"20px"
}}
onMouseEnter={(e) => {
  if (!loading) {
    e.target.style.transform = "translateY(-2px)";
    e.target.style.boxShadow = "0 15px 40px rgba(250,202,6,0.4)";
  }
}}
onMouseLeave={(e) => {
  e.target.style.transform = "translateY(0)";
  e.target.style.boxShadow = "0 10px 30px rgba(250,202,6,0.3)";
}}
>
{loading ? "Logging in..." : "Login Now"}
</button>

</form>

</div>

</div>

</div>

</div>

</div>

</>

);

}
