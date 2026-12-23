import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../slices/authSlice';
import { List, ListItem, ListItemIcon, ListItemText, Divider, SvgIcon, ListItemButton } from '@mui/material';


function Sidebar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <div style={{ width: 250, height: '100vh', backgroundColor: '#111', padding: '10px' }}>
      <List>
        <ListItem>
          <ListItemText primary={user?.email} secondary="Profile" />
        </ListItem>
        <ListItem disablePadding><ListItemButton>
          <ListItemIcon><SvgIcon><path d="M3 4h18v13H9l-6 4V4zm2 2v11l3.4-2H19V6H5z" /></SvgIcon></ListItemIcon>
          <ListItemText primary="New Chat" />
        </ListItemButton></ListItem>
      </List>
      <Divider />
      <List>
        <ListItem disablePadding><ListItemButton onClick={handleLogout}>
          <ListItemIcon><SvgIcon><path d="M4 3h9v2H6v14h7v2H4V3zm12 4 5 5-5 5-1.4-1.4 2.6-2.6H9v-2h8.2l-2.6-2.6L16 7z" /></SvgIcon></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton></ListItem>
      </List>
    </div>
  );
}

export default Sidebar;
