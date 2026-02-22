import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCHnnLmm7f3PRh7gwVkAdtbsuOdSJBvGW4",
  authDomain: "cake-shop83.firebaseapp.com",
  projectId: "cake-shop83",
  storageBucket: "cake-shop83.firebasestorage.app",
  messagingSenderId: "361282476072",
  appId: "1:361282476072:web:29541edd7e347467d6fd1d",
  measurementId: "G-XVMP1L11HV"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };