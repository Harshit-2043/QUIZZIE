import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [data, setData] = useState({});
  const nav = useNavigate();

  const handleLogin = async () => {
    const res = await axios.post("http://localhost:5000/login", data);
    if (res.data === "Success") nav("/quiz");
  };

  return (
    <div>
      <h2>Login</h2>
      <input placeholder="email" onChange={(e)=>setData({...data,email:e.target.value})}/>
      <input placeholder="password" onChange={(e)=>setData({...data,password:e.target.value})}/>
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}