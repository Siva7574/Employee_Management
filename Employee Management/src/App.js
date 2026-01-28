import React, { useState, useEffect } from 'react';
import {Routes, Route,useLocation,Navigate } from 'react-router-dom';
import './App.css';
import Navbar from './Navbar';
import 'bootstrap/dist/css/bootstrap.min.css';
import SignUp from './UIElements/authentication/SignUp'
// import ForgotPassword from './UIElements/authentication/ForgotPassword';
// import ValidateCode from './UIElements/authentication/ValidateCode';
import SignIn from './UIElements/authentication/SignIn';
// import VerifyEmail from './UIElements/authentication/VerifyEmail';
// import UpdatePassword from './UIElements/Settings/UpdatePassword';
// import Profile from './UIElements/Settings/Profile';
// import Settings from './UIElements/Settings/Setting';
import Home from './UIElements/Home/Home';
import Salary from './UIElements/Salary/Report';
import Attendance from './UIElements/Attendance/Attendance';
import Reports from './UIElements/Salary/Report';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });
  const [username, setUsername] = useState('');
  const [showIconsOnly, setShowIconsOnly] = useState(false);
  const location = useLocation();

  
 
  useEffect(() => {
    const noSelectElements = document.querySelectorAll('.App');
    noSelectElements.forEach((element) => {
      element.style.webkitUserSelect = 'none';
      element.style.mozUserSelect = 'none';
      element.style.msUserSelect = 'none';
      element.style.userSelect = 'none';
    });

    // Check remembered login status but don't reset isLoggedIn automatically
    if (!isLoggedIn && localStorage.getItem('rememberMe') === 'true') {
      const rememberedEmail = localStorage.getItem('rememberedEmail');
      const rememberedPassword = localStorage.getItem('rememberedPassword');
      
      if (rememberedEmail && rememberedPassword) {
        setUsername(rememberedEmail);
      }
    }
  }, [location.pathname, isLoggedIn]);

  

  
  const handleLogin = (username) => {
    setIsLoggedIn(true);
    setShowIconsOnly(false);
    setUsername(username);
    localStorage.setItem('isLoggedIn', 'true');
  };

  const handleSignout = () => {
    setIsLoggedIn(false);
    setUsername('');

    if (localStorage.getItem('rememberMe') !== 'true') {
      localStorage.clear();
    } else {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('accessLevel');
    }
  };

  

  return (
    <div className={`App ${isLoggedIn ? 'logged-in' : ''}`}>
      {isLoggedIn && <Navbar username={username} showIconsOnly={showIconsOnly} setShowIconsOnly={setShowIconsOnly} onSignout={handleSignout} />}

      <Routes>

        <Route path="/" element={isLoggedIn ? <Navigate to="/Home" /> :<SignIn onLogin={handleLogin} />} />
        {isLoggedIn && <Route path="/Home" element={<Home showIconsOnly={showIconsOnly} />}/>}
        {isLoggedIn && <Route path="/Attendance" element={<Attendance showIconsOnly={showIconsOnly} />}/>}
        {isLoggedIn && <Route path="/Reports" element={<Reports showIconsOnly={showIconsOnly} />}/>}
        <Route
          path="*"
          element={isLoggedIn ? <Navigate to="/Home" /> : <Navigate to="/" />}
        />
      </Routes>

    </div>
  );
}

export default App;
