import { useEffect, useRef, useState } from 'react';
import { imgurl, callApi, apibaseurl } from './lib';
import './App.css';
import ProgressBar from './components/ProgressBar.jsx';

const App = () => {
    const [isSignin, setIsSignIn] = useState(true);
    const finput = useRef();
    const [isProgress, setIsProgress] = useState(false);
    const [errorData, setErrorData] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(() => localStorage.getItem("rememberMe") === "true");
    const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });
    const [avatarMood, setAvatarMood] = useState("idle");
    const [isScanning, setIsScanning] = useState(false);

    const [signupData, setSignupData] = useState({
        fullname: "",
        phone: "",
        email: "",
        role: "",
        password: "",
        retypepassword: ""
        
    });

    const [signinData, setSigninData] = useState({
        username: "",
        password: ""
    });

    useEffect(()=>{
        setTimeout(() => {finput.current?.focus();}, 0);
    }, [isSignin]);

    useEffect(() => {
        window.AOS?.init({ duration: 750, easing: "ease-out-cubic", once: true });
    }, []);

    function resetForms(){
        setErrorData({});
        setSigninData({
            username: "",
            password: ""
        });

        setSignupData({
            fullname: "",
            phone: "",
            email: "", 
            role: "",
            password: "",
            retypepassword: ""
           
        });
    }

    function switchWindow(){
        setIsSignIn(prev => !prev);
        resetForms();
    }

    function setAuthMode(nextMode){
        if(isSignin === nextMode)
            return;

        setIsSignIn(nextMode);
        resetForms();
    }

    function handleSigninInput(e){
        const {name, value} = e.target;
        setSigninData({...signinData, [name]: value});
    }

    function handleSignupInput(e){
        const {name, value} = e.target;
        setSignupData({...signupData, [name]: value});
    }

    function validateSignup(){
        let errors = {};
        if(signupData.fullname === "") errors.fullname = true;
        if(signupData.phone === "") errors.phone = true;
        if(signupData.email === "") errors.email = true;
        if(signupData.role === "") errors.role = true;
        if(signupData.password === "") errors.password = true;
        if(signupData.retypepassword === "" || signupData.password !== signupData.retypepassword) errors.retypepassword = true;
   
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function validateSignin(){
        let errors = {};
        if(signinData.username === "") errors.username = true;
        if(signinData.password === "") errors.password = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    const getGreeting = () => {
        const hour = new Date().getHours();
        if(hour < 12) return "Good Morning";
        if(hour < 17) return "Good Afternoon";
        return "Good Evening";
    };

    const getPasswordStrength = (password) => {
        let score = 0;
        if(password.length >= 8) score++;
        if(/[A-Z]/.test(password)) score++;
        if(/[0-9]/.test(password)) score++;
        if(/[^A-Za-z0-9]/.test(password)) score++;

        if(score >= 4) return { label: "Strong password", className: "strong", width: "100%" };
        if(score >= 3) return { label: "Good password", className: "good", width: "72%" };
        if(score >= 2) return { label: "Fair password", className: "fair", width: "48%" };
        return { label: "Use 8+ chars, number, symbol", className: "weak", width: password ? "25%" : "0%" };
    };

    const passwordStrength = getPasswordStrength(isSignin ? signinData.password : signupData.password);

    function signin(){
        /*Connect backend using callApi() function from lib.js
        Refer lib.js for callApi() parameters*/
        if(validateSignin())
            return;

        setIsProgress(true);
        setIsScanning(true);
        setAvatarMood("scan");
        callApi("POST", apibaseurl + "/authservice/signin", {
            email: signinData.username,
            password: signinData.password
        }, null, signinResponseHandler);
    }

    function signup(){
        /*Connect backend using callApi() function from lib.js
        Refer lib.js for callApi() parameters*/
        if(validateSignup())
            return;

        setIsProgress(true);
        callApi("POST", apibaseurl + "/authservice/signup", signupData, null, signupResponseHandler);
    }

    function signinResponseHandler(res){
        if(res.code != 200){
            setAvatarMood("error");
            alert(res.message);
        }
        else{
            setAvatarMood("success");
            if(res.jwt) localStorage.setItem("token", res.jwt);
            localStorage.setItem("rememberMe", rememberMe ? "true" : "false");
            localStorage.setItem("lastLogin", new Date().toLocaleString());
            localStorage.setItem("userId", res.id);
            localStorage.setItem("fullname", res.fullname);
            localStorage.setItem("role", res.role);
            localStorage.setItem("username", signinData.username);
            document.body.classList.add("dashboard-zoom-open");
            setTimeout(() => window.location.replace("/home"), 520);
        }  
        setIsScanning(false);
        setIsProgress(false);
    }

    const handlePanelMouseMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
        const y = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        setCardTilt({ x, y });
    };

    function signupResponseHandler(res){
        alert(res.message);
        setIsProgress(false);
        setSignupData({
            fullname: "",
            phone: "",
            email: "",  
            role: "",
            password: "",
            retypepassword: "",
          
        });
        finput.current?.focus();
    }

    return (
        <div className='app'>
            <div className='auth-bg-particles' aria-hidden='true'>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
            </div>
            <div className='auth-shell'>
                <section className='brand-panel' data-aos='fade-right'>
                    <div className='brand-top'>
                        <img src={imgurl + "logo.png"} alt='Company logo' />
                    </div>
                    <div className='task-board-preview' aria-hidden='true'>
                        <div className='preview-header'>
                            <span>Today</span>
                            <strong>8 tasks</strong>
                        </div>
                        <div className='preview-lanes'>
                            <div className='lane active'>
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                            <div className='lane'>
                                <span></span>
                                <span></span>
                            </div>
                            <div className='lane done'>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                        <div className='preview-card main-card'>
                            <span>Design review</span>
                            <strong>72%</strong>
                        </div>
                        <div className='preview-card floating-card'>
                            <span>Team sync</span>
                            <strong>11:30</strong>
                        </div>
                    </div>
                    <div className='brand-copy'>
                        <span className='eyebrow'>Secure Task Hub</span>
                        <h1>{getGreeting()}, work brighter from the first click.</h1>
                        <p>A colorful access gateway for teams, managers, admins, and guests.</p>
                    </div>
                    <div className='brand-stats'>
                        <div>
                            <strong>Fast</strong>
                        </div>
                        <div>
                            <strong>Smart</strong>
                        </div>
                        <div>
                            <strong>Stylish</strong>
                        </div>
                    </div>
                </section>

                <main
                    className='auth-panel'
                    key={isSignin ? "signin" : "signup"}
                    data-aos='fade-left'
                    onMouseMove={handlePanelMouseMove}
                    onMouseLeave={() => setCardTilt({ x: 0, y: 0 })}
                    style={{ transform: `rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg)` }}
                >
                    <div className={`ai-login-assistant ${avatarMood}`} aria-hidden='true'>
                        <lottie-player
                            src="https://assets2.lottiefiles.com/packages/lf20_myejiggj.json"
                            background="transparent"
                            speed="1"
                            loop
                            autoplay
                        ></lottie-player>
                        <div className='robot-face'>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                    <div className='mobile-logo'>
                        <img src={imgurl + "logo.png"} alt='Company logo' />
                    </div>

                    <div className='auth-tabs'>
                        <button className={isSignin ? "active" : ""} onClick={()=>setAuthMode(true)}>Login</button>
                        <button className={!isSignin ? "active" : ""} onClick={()=>setAuthMode(false)}>Sign Up</button>
                    </div>

                    <div className='auth-heading'>
                        <span>{isSignin ? "Welcome back" : "Welcome here"}</span>
                        <h2>{isSignin ? "Login" : "Sign Up"}</h2>
                        <p className='typing-line'>{isSignin ? "Secure access to your task hub" : "Create your task hub account"}</p>
                    </div>

                    <div className='container-content'>
                        {isSignin? 
                            <>
                            <label>Username*</label>
                            <div className='input-group'>
                                <img src={imgurl + "user.png"} alt='' />
                                <input type='text' ref={finput} className={errorData.username ? 'error' : ''} placeholder='Enter email id' autoComplete='off' name="username" value={signinData.username} onChange={(e)=>handleSigninInput(e)} />
                            </div>
                            <label>Password*</label>
                            <div className='input-group'>
                                <img src={imgurl + "padlock.png"} alt='' />
                                <input type={showPassword ? 'text' : 'password'} className={errorData.password ? 'error' : ''} placeholder='Enter password' name='password' value={signinData.password} onChange={(e)=>handleSigninInput(e)} />
                                <button type='button' className='password-eye' aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((current) => !current)}>
                                    <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                </button>
                            </div>
                            <div className='auth-row'>
                                <label className='remember-me'>
                                    <input type='checkbox' checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                                    <span>Remember me</span>
                                </label>
                                <p>Forgot <span>Password?</span></p>
                            </div>
                            <div className={`password-strength ${passwordStrength.className}`}>
                                <span style={{ width: passwordStrength.width }}></span>
                                <small>{passwordStrength.label}</small>
                            </div>
                            <button className='primary-action' onClick={()=>signin()}>Login</button>
                            {isScanning && (
                                <div className='fingerprint-scan' aria-hidden='true'>
                                    <i className='fa-solid fa-fingerprint'></i>
                                    <span></span>
                                </div>
                            )}
                            <label className='switch-link' onClick={()=>switchWindow()}>Don't have an account? <span>Sign up</span></label>
                            </>
                        :
                            <>
                            <div className='form-grid'>
                                <div className='form-field wide'>
                                    <label>Full Name*</label>
                                    <div className='input-group'>
                                        <img src={imgurl + "user.png"} alt='' />
                                        <input type='text' ref={finput} className={errorData.fullname ? 'error' : ''}  placeholder='Enter full name' autoComplete='off' name='fullname' value={signupData.fullname} onChange={(e)=>handleSignupInput(e)} />
                                    </div>
                                </div>
                                <div className='form-field'>
                                    <label>Mobile Number*</label>
                                    <div className='input-group'>
                                        <img src={imgurl + "phone.png"} alt='' />
                                        <input type='text' className={errorData.phone ? 'error' : ''} placeholder='Enter mobile number' autoComplete='off' name='phone' value={signupData.phone} onChange={(e)=>handleSignupInput(e)} />
                                    </div>
                                </div>
                                <div className='form-field'>
                                    <label>Role*</label>
                                    <div className='input-group'>
                                        <select name='role' className={errorData.role ? 'error' : ''} value={signupData.role} onChange={(e)=>handleSignupInput(e)}>
                                            <option value="">Select a role</option>
                                            <option value="1">User</option>
                                            <option value="2">Manager</option>
                                            <option value="3">Admin</option>
                                            <option value="4">Guest</option>
                                        </select>
                                    </div>
                                </div>
                                <div className='form-field wide'>
                                    <label>Email Address*</label>
                                    <div className='input-group'>
                                        <img src={imgurl + "email.png"} alt='' />
                                        <input type='text' className={errorData.email ? 'error' : ''} placeholder='Enter email id' autoComplete='off' name='email' value={signupData.email} onChange={(e)=>handleSignupInput(e)} />
                                    </div>
                                </div>
                                <div className='form-field'>
                                    <label>Password*</label>
                                    <div className='input-group'>
                                        <img src={imgurl + "padlock.png"} alt='' />
                                        <input type={showPassword ? 'text' : 'password'} className={errorData.password ? 'error' : ''} placeholder='Enter password' autoComplete='off' name='password' value={signupData.password} onChange={(e)=>handleSignupInput(e)} />
                                        <button type='button' className='password-eye' aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((current) => !current)}>
                                            <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                        </button>
                                    </div>
                                    <div className={`password-strength ${passwordStrength.className}`}>
                                        <span style={{ width: passwordStrength.width }}></span>
                                        <small>{passwordStrength.label}</small>
                                    </div>
                                </div>
                                <div className='form-field'>
                                    <label>Re-type Password*</label>
                                    <div className='input-group'>
                                        <img src={imgurl + "padlock.png"} alt='' />
                                        <input type='password' className={errorData.retypepassword ? 'error' : ''} placeholder='Re-type password' autoComplete='off' name='retypepassword' value={signupData.retypepassword} onChange={(e)=>handleSignupInput(e)} />
                                    </div>
                                </div>
                            </div>
                            <button className='primary-action' onClick={()=>signup()}>Register</button>
                            <label className='switch-link' onClick={()=>switchWindow()}>Already have an account? <span>Sign in</span></label>
                            </>
                        }
                    </div>
                    <div className='container-footer'>Copyright @2500032054. All rights reserved.</div>
                </main>
            </div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default App;
