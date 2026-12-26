import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from './src/redux/store';
import App from './App';
import './index.css';

export default function Connected() {
  return <Provider store={store}><BrowserRouter><App /></BrowserRouter></Provider>;
}
