import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../../firebase';

const toUser = (user) => ({
  uid: user.uid,
  email: user.email,
  displayName: user.displayName || '',
});

export const loginUser = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return toUser(credential.user);
  } catch (error) {
    return rejectWithValue(error.message || 'Could not sign in. Please try again.');
  }
});

export const registerUser = createAsyncThunk('auth/register', async ({ email, password, username }, { rejectWithValue }) => {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const displayName = username.trim();
    await updateProfile(credential.user, { displayName });
    return toUser(credential.user);
  } catch (error) {
    return rejectWithValue(error.message || 'Could not create your account. Please try again.');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await signOut(auth);
  } catch (error) {
    return rejectWithValue(error.message || 'Could not sign out. Please try again.');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: false, error: null },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(registerUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(logoutUser.fulfilled, (state) => { state.user = null; state.error = null; })
      .addCase(logoutUser.rejected, (state, action) => { state.error = action.payload; });
  },
});

export const { setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
