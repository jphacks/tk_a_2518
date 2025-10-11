import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBTF8gCnaJK_QJcWFSFJRRihdaccQljQMs",
  authDomain: "hello-expo-ccaa0.firebaseapp.com",
  projectId: "hello-expo-ccaa0",
  storageBucket: "hello-expo-ccaa0.firebasestorage.app",
  messagingSenderId: "854816361497",
  appId: "1:854816361497:web:9f683a2d831e98b6b46e88",
  measurementId: "G-RJTFG418R3",
};

// Firebaseを初期化
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
