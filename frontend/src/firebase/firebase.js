import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "project-9f7d8.firebaseapp.com",
  projectId: "project-9f7d8",
  storageBucket: "project-9f7d8.firebasestorage.app",
  messagingSenderId: "841480600910",
  appId: "1:841480600910:web:15e2957719b8750105f21f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

export const signInWithGooglePopup = () => {
  return signInWithPopup(auth, provider);
};
