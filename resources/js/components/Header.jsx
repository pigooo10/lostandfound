import React, { useState } from "react";
import { FaUser, FaSignOutAlt } from "react-icons/fa";
import axios from "axios";

export default function Header(){

const [hover, setHover] = useState(null);
const currentPath = window.location.pathname;

// Ambil data user dari localStorage
const authUser = JSON.parse(localStorage.getItem("auth_user") || "{}");
const userName = authUser.name || "Admin";
const userRole = authUser.role || "admin";

const handleLogout = () => {
  axios.post("/api/logout")
    .finally(() => {
      // Hapus data auth dari localStorage
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      // Hapus header Authorization
      delete axios.defaults.headers.common["Authorization"];
      // Redirect ke login
      window.location.href = "/login";
    });
};

return(

<header style={styles.header}>

<div style={styles.container}>

{/* LEFT - LOGO */}

<div style={styles.left}>

<img
src="/images/logocititrans.png"
alt="Cititrans"
style={styles.logo}
/>

</div>


{/* MIDDLE - MENU */}

<nav style={styles.nav}>

<a
href="/lost-items"
style={{
...styles.link,
color: currentPath === "/lost-items" ? "#faca06" : "#fff"
}}
onMouseEnter={()=>setHover("lost")}
onMouseLeave={()=>setHover(null)}
>

Lost

<span
style={{
...styles.underline,
width:
hover==="lost" || currentPath === "/lost-items"
? "100%"
: "0%"
}}
/>

</a>


<a
href="/found-items"
style={{
...styles.link,
color: currentPath === "/found-items" || currentPath === "/" ? "#faca06" : "#fff"
}}
onMouseEnter={()=>setHover("found")}
onMouseLeave={()=>setHover(null)}
>

Found

<span
style={{
...styles.underline,
width:
hover==="found" || currentPath === "/found-items" || currentPath === "/"
? "100%"
: "0%"
}}
/>

</a>

{(userRole === 'admin' || userRole === 'management') && (
<a
href="/log"
style={{
...styles.link,
color: currentPath === "/log" ? "#faca06" : "#fff"
}}
onMouseEnter={()=>setHover("log")}
onMouseLeave={()=>setHover(null)}
>

Log

<span
style={{
...styles.underline,
width:
hover==="log" || currentPath === "/log"
? "100%"
: "0%"
}}
/>

</a>
)}

</nav>


{/* RIGHT - USER INFO + LOGOUT */}

<div style={styles.right}>

{/* USER PROFILE */}
<div style={styles.userProfile}>
  <FaUser style={styles.userIcon} />
  <div>
    <div style={styles.userName}>{userName}</div>
    <div style={styles.userRole}>
      <span style={styles.roleBadge}>{userRole.toUpperCase()}</span>
    </div>
  </div>
</div>

{/* LOGOUT BUTTON */}
<button
  onClick={handleLogout}
  style={styles.logoutBtn}
  onMouseEnter={(e) => {
    e.currentTarget.style.background = "rgba(239,68,68,0.9)";
    e.currentTarget.style.transform = "translateY(-1px)";
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.background = "rgba(239,68,68,0.15)";
    e.currentTarget.style.transform = "translateY(0)";
  }}
  title="Logout"
>
  <FaSignOutAlt style={{fontSize:"16px"}} />
  <span style={{marginLeft:"6px", fontSize:"13px", fontWeight:"600"}}>Logout</span>
</button>

</div>

</div>

</header>

)

}

const styles={

header:{
background:"#0f0f0f",
width:"100%"
},

container:{
maxWidth:"1200px",
margin:"auto",
display:"flex",
alignItems:"center",
justifyContent:"space-between",
padding:"2px 20px"
},

left:{
display:"flex",
alignItems:"center"
},

logo:{
height:"150px"
},

nav:{
display:"flex",
gap:"30px"
},

link:{
position:"relative",
color:"#fff",
textDecoration:"none",
fontSize:"25px",
fontWeight:"500",
paddingBottom:"6px",
cursor:"pointer",
transition:"color 0.2s ease"
},

underline:{
position:"absolute",
left:"0",
bottom:"0",
height:"3px",
background:"#faca06",
transition:"width 0.3s ease"
},

right:{
display:"flex",
gap:"12px",
alignItems:"center"
},

userProfile:{
display:"flex",
alignItems:"center",
gap:"10px",
padding:"8px 16px",
background:"rgba(250, 202, 6, 0.1)",
border:"1px solid #faca06",
borderRadius:"20px",
cursor:"default",
transition:"all 0.3s ease"
},

userIcon:{
fontSize:"18px",
color:"#faca06"
},

userName:{
color:"#fff",
fontWeight:"600",
fontSize:"14px",
lineHeight:"1.2"
},

userRole:{
marginTop:"2px"
},

roleBadge:{
fontSize:"10px",
fontWeight:"700",
color:"#faca06",
letterSpacing:"0.5px",
textTransform:"uppercase"
},

logoutBtn:{
display:"flex",
alignItems:"center",
background:"rgba(239,68,68,0.15)",
border:"1px solid rgba(239,68,68,0.4)",
color:"#fca5a5",
padding:"8px 16px",
borderRadius:"20px",
cursor:"pointer",
transition:"all 0.3s ease"
},

}
