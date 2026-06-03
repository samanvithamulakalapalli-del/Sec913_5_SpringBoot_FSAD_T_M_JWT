import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apibaseurl } from '../lib.js';

const LoginPage = () => {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const login = async () => {

        try{

            const response = await fetch(
                `${apibaseurl}/authservice/signin`,
                {
                    method: "POST",

                    headers:{
                        "Content-Type":"application/json"
                    },

                    body: JSON.stringify({
                        email: username,
                        password: password
                    })
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Login failed", response.status, response.statusText, errorText);
                alert(`Backend Error: ${response.status} ${response.statusText}`);
                return;
            }

            const data = await response.json();

            console.log(data);

            if(data.code === 200){

                alert("Login Success");
                localStorage.setItem("userId", data.id);
                localStorage.setItem("fullname", data.fullname);
                localStorage.setItem("role", data.role);

                navigate("/home");

            }else{

                alert(data.message);
            }

        }catch(error){

            console.log(error);

            alert("Backend Error");
        }
    };

    return (

        <div
            style={{
                height:"100vh",
                display:"flex",
                justifyContent:"center",
                alignItems:"center",
                background:"#ffe4ec"
            }}
        >

            <div
                style={{
                    width:"350px",
                    background:"white",
                    padding:"30px",
                    borderRadius:"15px",
                    boxShadow:"0px 0px 10px rgba(0,0,0,0.2)"
                }}
            >

                <h2
                    style={{
                        color:"#ff4f87",
                        marginBottom:"20px"
                    }}
                >
                    Login
                </h2>

                <input
                    type="text"
                    placeholder="Enter Email"
                    value={username}
                    onChange={(e)=>setUsername(e.target.value)}
                    style={{
                        width:"100%",
                        padding:"12px",
                        marginBottom:"15px",
                        borderRadius:"10px",
                        border:"1px solid #ccc"
                    }}
                />

                <input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e)=>setPassword(e.target.value)}
                    style={{
                        width:"100%",
                        padding:"12px",
                        marginBottom:"20px",
                        borderRadius:"10px",
                        border:"1px solid #ccc"
                    }}
                />

                <button
                    onClick={login}
                    style={{
                        width:"100%",
                        padding:"12px",
                        background:"#ff4f87",
                        color:"white",
                        border:"none",
                        borderRadius:"10px",
                        fontSize:"16px",
                        cursor:"pointer"
                    }}
                >
                    Login
                </button>

            </div>

        </div>
    );
};

export default LoginPage;
