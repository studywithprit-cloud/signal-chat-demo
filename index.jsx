import React, {lazy, Suspense, useState} from "react";
import {createRoot} from "react-dom/client";
import "./index.css";

const Connected = lazy(()=>import("./Connected"));
const config = import.meta.env;
const ready = [config.VITE_FIREBASE_API_KEY,config.VITE_FIREBASE_PROJECT_ID,
  config.VITE_FIREBASE_AUTH_DOMAIN,config.VITE_FIREBASE_APP_ID].every(Boolean);

function Preview() {
  const [messages,setMessages] = useState([]);
  const [draft,setDraft] = useState("");
  return <main className="demo">
    <small>LOCAL PREVIEW</small><h1>Chat notebook</h1>
    <p>Firebase is disconnected. Practice composing messages here. Nothing is sent or saved. Refresh to start over.</p>
    <ol aria-live="polite">{messages.map((text,i)=><li key={i}>{text}</li>)}</ol>
    <form onSubmit={event=>{
      event.preventDefault();
      if (!draft.trim()) return;
      setMessages([...messages,draft.trim()]);
      setDraft("");
    }}>
      <label htmlFor="draft">Practice message</label>
      <input id="draft" autoComplete="off" maxLength={1000} value={draft} onChange={e=>setDraft(e.target.value)}/>
      <button disabled={!draft.trim()}>Add locally</button>
      <button type="button" disabled={!messages.length || !!draft}
        onClick={() => {setDraft(messages[messages.length-1]);setMessages(messages.slice(0,-1));}}>
        Edit last message</button>
      <button type="button" disabled={!messages.length} onClick={()=>setMessages([])}>Clear messages</button>
    </form>
  </main>;
}

createRoot(document.getElementById("root")).render(
  <Suspense fallback={<p>Opening chat…</p>}>{ready ? <Connected/> : <Preview/>}</Suspense>
);
