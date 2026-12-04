export { initializeApp } from 'firebase/app';
export { getAuth, initializeAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword,
  signInWithCustomToken, signOut, sendPasswordResetEmail, setPersistence, browserLocalPersistence,
  browserSessionPersistence } from 'firebase/auth';
export { getFirestore, connectFirestoreEmulator, doc, collection, onSnapshot,
  getDocFromServer, getDocsFromServer, setDoc, serverTimestamp, runTransaction } from 'firebase/firestore';
