import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { collection, doc, getDoc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { Alert, Box, Button, List, ListItem, ListItemText, TextField, Typography } from '@mui/material';
import { db } from '../../firebase';
import { clearMessages, sendMessage, setMessages } from '../slices/chatSlice';
import { decryptMessage, encryptMessage } from '../utils/encryption';

export default function ChatRoom() {
  const { roomId } = useParams();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { messages, loading, error } = useSelector((state) => state.chat);
  const [newMessage, setNewMessage] = useState('');
  const [roomKey, setRoomKey] = useState('');
  const [roomError, setRoomError] = useState('');

  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    setRoomKey('');
    setRoomError('');
    dispatch(clearMessages());

    const loadRoom = async () => {
      try {
        const roomSnapshot = await getDoc(doc(db, 'chats', roomId));
        if (!roomSnapshot.exists()) throw new Error('This chat could not be found.');
        const room = roomSnapshot.data();
        if (!user?.uid || !room.participants?.includes(user.uid)) {
          throw new Error('You do not have access to this chat.');
        }
        if (typeof room.encryptionKey !== 'string' || !room.encryptionKey) {
          throw new Error('This chat is missing its encryption key.');
        }
        if (cancelled) return;
        setRoomKey(room.encryptionKey);
        const messagesQuery = query(collection(db, 'chats', roomId, 'messages'), orderBy('createdAt'));
        unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
          dispatch(setMessages(snapshot.docs.map((messageDoc) => ({ id: messageDoc.id, ...messageDoc.data() }))));
        }, (listenerError) => setRoomError(listenerError.message || 'Could not load chat messages.'));
      } catch (loadError) {
        if (!cancelled) setRoomError(loadError.message || 'Could not open this chat.');
      }
    };

    loadRoom();
    return () => {
      cancelled = true;
      unsubscribe();
      dispatch(clearMessages());
    };
  }, [dispatch, roomId, user?.uid]);

  const handleSend = async (event) => {
    event.preventDefault();
    const text = newMessage.trim();
    if (!text || !user || !roomKey || loading) return;
    try {
      await dispatch(sendMessage({ roomId, message: encryptMessage(text, roomKey), user })).unwrap();
      setNewMessage('');
    } catch {
      // The Redux error is displayed below and the draft remains available.
    }
  };

  if (!roomKey && !roomError) return <Typography sx={{ p: 3 }}>Loading chat…</Typography>;

  return (
    <Box sx={{ p: 2, height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Private chat</Typography>
      {(roomError || error) && <Alert severity="error" sx={{ mb: 2 }}>{roomError || error}</Alert>}
      <List aria-live="polite" sx={{ flexGrow: 1, overflow: 'auto' }}>
        {messages.map((message) => (
          <ListItem key={message.id} divider>
            <ListItemText
              primary={`${message.uid === user?.uid ? 'You' : 'Other'}: ${decryptMessage(message.text, roomKey)}`}
              secondary={message.createdAt?.toDate?.()?.toLocaleString() || 'Sending…'}
            />
          </ListItem>
        ))}
      </List>
      <Box component="form" onSubmit={handleSend} sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <TextField
          fullWidth
          value={newMessage}
          onChange={(event) => setNewMessage(event.target.value)}
          inputProps={{ maxLength: 10000, 'aria-label': 'Message' }}
          placeholder="Write a message…"
          disabled={!roomKey || Boolean(roomError)}
        />
        <Button type="submit" variant="contained" disabled={!newMessage.trim() || loading || Boolean(roomError)}>
          {loading ? 'Sending…' : 'Send'}
        </Button>
      </Box>
    </Box>
  );
}
