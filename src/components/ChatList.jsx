// Placeholder for contact/chat list - Fetch from Firestore 'chats' collection
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { List, ListItem, ListItemText, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

function ChatList() {
  const user = useSelector((state) => state.auth.user);
  const [chats, setChats] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'chats'), where('participants', 'array-contains', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChats(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [user]);

  return (
    <div>
      <Typography variant="h6">Chats</Typography>
      <List>
        {chats.map((chat) => (
          <ListItem key={chat.id} component={Link} to={`/chat/${chat.id}`}>
            <ListItemText primary={chat.name || 'Unnamed Chat'} />
          </ListItem>
        ))}
      </List>
    </div>
  );
}

export default ChatList;
