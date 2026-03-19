// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBxYrZ9QIYv2tEjpNcKjl-zJzpSHIt3uTo",
  authDomain: "finance-app-3b24a.firebaseapp.com",
  projectId: "finance-app-3b24a",
  storageBucket: "finance-app-3b24a.firebasestorage.app",
  messagingSenderId: "875235192799",
  appId: "1:875235192799:web:c2c322f35c64257c3dde6a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
