# Firebase Shopping List (Expo)

This app implements the assignment requirements with Firebase Firestore:
- Retrieving data
- Adding data
- Deleting data

## 1) Install dependencies

```bash
npm install
```

## 2) Create Firebase project

1. Go to Firebase Console.
2. Create a project.
3. Enable **Firestore Database**.
4. Add a **Web app** to the project.
5. Copy the Firebase config values.

## 3) Configure app

Open `firebaseConfig.ts` and replace placeholders:
- `YOUR_API_KEY`
- `YOUR_PROJECT_ID`
- `YOUR_MESSAGING_SENDER_ID`
- `YOUR_APP_ID`

## 4) Firestore data model

Collection used by app:
- `shoppingItems`

Document fields:
- `name` (string)

## 5) Run app

```bash
npm run start
```

Then open Android/iOS/Web from Expo.

## Files

- `App.tsx`: UI and Firestore read/add/delete logic
- `firebaseConfig.ts`: Firebase app + Firestore initialization
