# Signal Chat Demo

Use fictional test messages only. The Firebase exercise stores the conversation key with the conversation and provides no end-to-end privacy guarantee.

A real-time chat exercise with account creation, login and Firestore-backed conversations.

**React · Redux Toolkit · Firebase**

## How it works

Firebase Authentication manages accounts. Redux tracks client state. The chat components handle room selection and messages.

## Run locally

Use Node.js 22 with npm. Use an isolated Firebase project. Enable email and password authentication, create Firestore, and copy `.env.example` to `.env.local`. Supply that project’s web configuration and review `firestore.rules` before allowing any clients to connect.

```powershell
npm ci
npm run dev
```

## What to check

Sign in with two test accounts in separate browser sessions. Verify message delivery and check that a third account cannot access unrelated conversations.

## Verification

Run from the project root.

```powershell
npm run build
```

## Scope and limitations

Room keys live alongside room data in Firestore. Anyone with access to both can read messages. This is a learning project without Signal protocol compatibility. The CryptoJS dependency is deprecated. Use synthetic messages only.

## Local practice mode

Run npm ci and npm run dev without Firebase configuration. Compose a practice message, clear the list or reload to discard it. Messages stay in memory in this tab. Connected chat is loaded only when Firebase settings are provided.

Keep connected mode private pending Firestore access review and replacement of deprecated dependencies. Do not use this prototype for confidential messages.

## Edit the last practice message without overwriting a draft

In offline preview, leave the composer empty and choose Edit last message. Add locally puts the edited text back in the notebook.

## Test room access offline

Start the Firestore emulator with project demo-signal, host 127.0.0.1, port 8787 and the included firestore.rules. Run `node check-rules.mjs` after npm ci. This tests membership, sender identity, room changes and invalid keys with synthetic users. The room key lives alongside messages, so this demo provides no end-to-end confidentiality. Use fictional messages only.
