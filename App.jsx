import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { setUser } from './src/slices/authSlice';
import Login from './src/components/Login';
import Register from './src/components/Register';
import Sidebar from './src/components/Sidebar';
import ChatList from './src/components/ChatList';
import ChatRoom from './src/components/ChatRoom';

function App() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  useEffect(() => onAuthStateChanged(auth, (firebaseUser) => {
    dispatch(setUser(firebaseUser ? {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName || '',
    } : null));
  }), [dispatch]);

  return (
    <div className="App">
      {user ? (
        <>
          <Sidebar />
          <Routes>
            <Route path="/" element={<ChatList />} />
            <Route path="/chat/:roomId" element={<ChatRoom />} />
          </Routes>
        </>
      ) : (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
        </Routes>
      )}
    </div>
  );
}

export default App;
