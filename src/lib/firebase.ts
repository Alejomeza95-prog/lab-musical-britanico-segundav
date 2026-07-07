import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAe0jBp_4bDebeP3RMpIwbW3bVCzayvcyc",
  authDomain: "lab-musical-britanico.firebaseapp.com",
  databaseURL: "https://lab-musical-britanico-default-rtdb.firebaseio.com",
  projectId: "lab-musical-britanico",
  storageBucket: "lab-musical-britanico.firebasestorage.app",
  messagingSenderId: "830602560806",
  appId: "1:830602560806:web:4b1cf09e513dece4b56de7",
  measurementId: "G-FWEEBHYRTC"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAILS = [
  "sandracastro626@gmail.com",
  "diegoalejandro.narvaezmeza95@gmail.com",
  "mafecogu16@gmail.com",
  "marloncoral@gmail.com"
];
