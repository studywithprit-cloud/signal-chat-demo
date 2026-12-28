// Offline only. Start the Firestore emulator on 127.0.0.1:8787 with firestore.rules.
import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, serverTimestamp, terminate, setLogLevel } from 'firebase/firestore';
import assert from 'node:assert/strict';

setLogLevel('silent');
const clients = ['alice', 'bob', 'other'].map(sub => {
  const db = getFirestore(initializeApp({ projectId: 'demo-signal' }, sub));
  connectFirestoreEmulator(db, '127.0.0.1', 8787, { mockUserToken: { sub } });
  return db;
});
const [a, b, outsider] = clients;
const room = 'chats/' + Date.now();
const path = room + '/messages/first';
const denied = operation => assert.rejects(operation, { code: 'permission-denied' });
const metadata = { participants: ['alice', 'bob'], encryptionKey: 'sample', createdAt: serverTimestamp() };
const message = { uid: 'alice', text: 'demo', createdAt: serverTimestamp() };
try {
  await denied(setDoc(doc(a, room), { ...metadata, encryptionKey: '' }));
  await setDoc(doc(a, room), metadata);
  await denied(setDoc(doc(a, room), { ...metadata, participants: ['alice', 'other'] }));
  await denied(setDoc(doc(b, path), message));
  await setDoc(doc(a, path), message);
  assert.equal((await getDoc(doc(b, path))).data().text, 'demo');
  await denied(getDoc(doc(outsider, room)));
  await denied(getDoc(doc(outsider, path)));
  await denied(setDoc(doc(outsider, path + '2'), { ...message, uid: 'other' }));
  console.log('Chat access checks passed');
} finally {
  await Promise.all(clients.map(db => terminate(db)));
}
