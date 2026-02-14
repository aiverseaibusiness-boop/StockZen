
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAOb_V6o3PBQU70oQl6jmquZFLnrk8HxLo",
  authDomain: "stockzen-70798.firebaseapp.com",
  projectId: "stockzen-70798",
  storageBucket: "stockzen-70798.firebasestorage.app",
  messagingSenderId: "581819107581",
  appId: "1:581819107581:web:6425fb54a1eb1a06b25694",
  measurementId: "G-1QYNK2F2WH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
