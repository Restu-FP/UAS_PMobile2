// Import the functions you need from the SDKs you need
import { getAnalytics } from "firebase/analytics";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDJXi_O7WSmnMCEaDNsYHoDfgnBElGWs2I",
  authDomain: "mini-siakad.firebaseapp.com",
  projectId: "mini-siakad",
  storageBucket: "mini-siakad.firebasestorage.app",
  messagingSenderId: "958947243216",
  appId: "1:958947243216:web:bd07051b175fb49b011ad5",
  measurementId: "G-CL8H9SD34K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : undefined;
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { analytics, app, auth, db, storage };
// ...existing code...