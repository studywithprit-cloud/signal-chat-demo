import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { generateRoomKey } from '../utils/encryption';

export const createChatRoom = createAsyncThunk('chat/createRoom', async ({ userId, participantId }, { rejectWithValue }) => {
  if (!userId || !participantId || userId === participantId) {
    return rejectWithValue('Choose another valid user to start a chat.');
  }
  try {
    const roomRef = doc(collection(db, 'chats'));
    const key = generateRoomKey();
    await setDoc(roomRef, {
      participants: [userId, participantId],
      encryptionKey: key,
      createdAt: serverTimestamp(),
    });
    return { id: roomRef.id };
  } catch (error) {
    return rejectWithValue(error.message || 'Could not create the chat.');
  }
});

export const sendMessage = createAsyncThunk('chat/sendMessage', async ({ roomId, message, user }, { rejectWithValue }) => {
  const text = message?.trim();
  if (!roomId || !text || text.length > 10000 || !user?.uid) {
    return rejectWithValue('Message is empty or too long.');
  }
  try {
    await addDoc(collection(db, 'chats', roomId, 'messages'), {
      text,
      uid: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    return rejectWithValue(error.message || 'Could not send the message.');
  }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: { messages: [], loading: false, error: null },
  reducers: {
    setMessages(state, action) { state.messages = action.payload; },
    clearMessages(state) { state.messages = []; state.error = null; },
    clearChatError(state) { state.error = null; },
  },
  extraReducers(builder) {
    builder
      .addCase(sendMessage.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(sendMessage.fulfilled, (state) => { state.loading = false; })
      .addCase(sendMessage.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createChatRoom.rejected, (state, action) => { state.error = action.payload; });
  },
});

export const { setMessages, clearMessages, clearChatError } = chatSlice.actions;
export default chatSlice.reducer;
