import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";

import {
    getFirestore, collection, addDoc, getDoc, doc, setDoc, onSnapshot, query, orderBy
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

import {
    getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendEmailVerification
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";



// Replace with your Firebase config
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyDFRveJlgcd5wIfclx28vYxos_w2S7z59M",
    authDomain: "ff-tournament-gonu.firebaseapp.com",
    projectId: "ff-tournament-gonu",
    storageBucket: "ff-tournament-gonu.firebasestorage.app",
    messagingSenderId: "963168625937",
    appId: "1:963168625937:web:93a319df3e2838caeb98b0",
    measurementId: "G-FWSJE93RJF"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Elements
const authSection = document.getElementById("auth-section");
const detailsSection = document.getElementById("details-section");
const chatSection = document.getElementById("chat-section");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const saveDetailsBtn = document.getElementById("saveDetailsBtn");
const sendBtn = document.getElementById("sendBtn");
const name = document.getElementById("name");
const email = document.getElementById("email");
const mobile = document.getElementById("mobile");
const password = document.getElementById("password");
const dob = document.getElementById("dob");
const alias = document.getElementById("alias");
const bio = document.getElementById("bio");
const messageInput = document.getElementById("messageInput");
const messagesDiv = document.getElementById("messages");
const closeBtn = document.getElementById("closeBtn");

let currentUser = null;
let currentAlias = "";

// Auth State
onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        const userDoc = doc(db, "users", user.uid);
        const snap = await getDoc(userDoc);
        if (snap.exists()) {
            currentAlias = snap.data().alias || "Unknown";
            showChat();
        } else {
            showDetailsForm();
        }
    } else {
        currentUser = null;
        showAuth();
    }
});

// UI Switch
function showAuth() { authSection.classList.remove("hidden"); detailsSection.classList.add("hidden"); chatSection.classList.add("hidden"); }
function showDetailsForm() { authSection.classList.add("hidden"); detailsSection.classList.remove("hidden"); chatSection.classList.add("hidden"); }
function showChat() { authSection.classList.add("hidden"); detailsSection.classList.add("hidden"); chatSection.classList.remove("hidden"); loadMessages(); }

// Login
loginBtn.onclick = async () => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email.value, password.value);
        currentUser = userCredential.user;
        console.log("Login success", currentUser);

        if (!currentUser.emailVerified) {
            document.getElementById("msg").innerText="Please verify your email first! Verification email sent again.";
            document.getElementById("errAlrt").style.display="block";
            await signOut(auth);
            return;
        }

        const userDoc = doc(db, "users", currentUser.uid);
        const snap = await getDoc(userDoc);
        if (snap.exists()) {
            currentAlias = snap.data().alias || "Unknown";
            showChat();
        } else {
            showDetailsForm();
        }
    } catch (e) {
        console.error("Login error:", e);
        alert(e.message);
    }
};



// Signup
signupBtn.onclick = async () => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value);
        currentUser = userCredential.user;
        console.log("Signup success", currentUser);
        await sendEmailVerification(currentUser);
        document.getElementById("msg").innerText="Verification email sent! Verify your email first else you cannot login or add more details.If more details form appear then please close and login after verifying email.";
        document.getElementById("errAlrt").style.display="block";
        await signOut(auth);
        showAuth();
    } catch (e) {
        console.error("Signup error:", e);
        alert(e.message);
    }
};




// Save details
saveDetailsBtn.onclick = async () => {
    try {
        await setDoc(doc(db, "users", currentUser.uid), {
            uid: currentUser.uid, email: currentUser.email, dob: dob.value, alias: alias.value, bio: bio.value, name: name.value, mobile: mobile.value, firstLogin: new Date().toISOString()
        });
        currentAlias = alias.value;
        showChat();
    } catch (e) { console.error(e); }
};

// Send message
sendBtn.onclick = async () => {
    if (messageInput.value.trim() === "") return;
    try {
        await addDoc(collection(db, "massages"), {
            uid: currentUser.uid, alias: currentAlias, text: messageInput.value, time: new Date()
        });
        messageInput.value = "";
    } catch (e) { console.error(e); }
};

// Real-time messages with bubbles
function loadMessages() {
    const q = query(collection(db, "massages"), orderBy("time"),);
    onSnapshot(q, snapshot => {
        messagesDiv.innerHTML = "";
        snapshot.forEach(doc => {
            const data = doc.data();
            const div = document.createElement("div");
            div.className = `p-2 mb-1 rounded max-w-[80%] break-words`;
            // Style for self vs others
            if (data.uid === currentUser.uid) div.className += " bg-blue-100 text-black self-end";
            else div.className += " bg-gray-300 text-black self-start";
            // Add alias + text + timestamp
            const time = new Date(data.time?.seconds ? data.time.seconds * 1000 : data.time);
            let hours = time.getHours();
            const ampm = hours >= 12 ? "PM" : "AM";
            hours = hours % 12;
            hours = hours ? hours : 12; // handle 0 as 12

            const minutes = time.getMinutes().toString().padStart(2, "0");
            const day = time.getDate().toString().padStart(2, "0");
            const month = (time.getMonth() + 1).toString().padStart(2, "0");

            const formattedTime = `${hours}:${minutes}${ampm},${day}/${month}`;
            div.innerHTML = `${data.alias || "Unknown"}: ${data.text} <br><span class="timeDt">[${formattedTime}]</span>`;
            messagesDiv.appendChild(div);
        });
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });
}

closeBtn.onclick = () => {
    document.getElementById("errAlrt").style.display="none";
    document.getElementById("msg").innerText = "Loading...";
}