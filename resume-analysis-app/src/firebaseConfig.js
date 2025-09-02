import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDHcUwWjNbU9gA1x0OBUbahdJ04Y4Xg5Z8",
  authDomain: "resumeevaluation-bce9d.firebaseapp.com",
  projectId: "resumeevaluation-bce9d",
  storageBucket: "resumeevaluation-bce9d.firebasestorage.app",
  messagingSenderId: "1092948171023",
  appId: "1:1092948171023:web:8218cd80bc9f89b6a3467a",
  databaseURL: ""
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);