import axios from "axios";
import { useState } from "react-router-dom";

export default function Signup() {
  const [data, setData] = useState({});

  const handleSignup = async () => {
    await axios.post("http://localhost:5000/signup", data);
    alert("User Created");
  };

  return (
    <div>
      <h2>Signup</h2>
      <input placeholder="email" onChange={(e)=>setData({...data,email:e.target.value})}/>
      <input placeholder="password" onChange={(e)=>setData({...data,password:e.target.value})}/>
      <button onClick={handleSignup}>Signup</button>
    </div>
  );
}