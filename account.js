import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";


// 🔹 Replace with your Firebase config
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
const auth = getAuth(app);
const db = getFirestore(app);

onAuthStateChanged(auth, async (user) => {
    if (user) {
        const uid = user.uid;
        const docRef = doc(db, "users", uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();

            const time = new Date(data.time?.seconds ? data.time.seconds * 1000 : data.firstLogin); // works if stored as ISO string
            // const time2 = new Date(data.time?.seconds ? data.time.seconds * 1000 : data.time);

            let hours = time.getHours();
            const ampm = hours >= 12 ? "PM" : "AM";
            hours = hours % 12;
            hours = hours ? hours : 12; // handle 0 as 12

            const minutes = time.getMinutes().toString().padStart(2, "0");
            const day = time.getDate().toString().padStart(2, "0");
            const month = (time.getMonth() + 1).toString().padStart(2, "0");

            const formattedTime = `${hours}:${minutes}${ampm},${day}/${month}`;
            // Fill page fields
            document.getElementById("name2").textContent = data.name.toUpperCase() || "—";
            document.getElementById("alias2").textContent = "@" + data.alias || "—";
            document.getElementById("email2").textContent = user.email || "—";
            document.getElementById("dob2").textContent = data.dob || "—";
            document.getElementById("first-login2").textContent = formattedTime || "—";
            document.getElementById("uid2").textContent = uid;
            document.getElementById("mobile2").textContent = "+91 "+data.mobile || "—";
            document.getElementById("bio2").textContent = data.bio || "I am using Weeei Chat App!";

            // Set avatar initial
            document.getElementById("avatar").textContent = data.name
                ? data.name.charAt(0).toUpperCase()
                : "?";
        } else {
            alert("No user data found in Firestore!");
        }
    } else {
        // Not logged in → redirect to login page
        window.location.href = "index.html";
    }
});

// ✅ Logout
window.addEventListener("DOMContentLoaded", () => {
    const logoutBtn = document.getElementById("logoutBtn2");
    logoutBtn.addEventListener("click", async () => {
        await signOut(auth);
        window.location.href = "index.html";
    });
    const resetBtn = document.getElementById("reset-pass");
    resetBtn.addEventListener("click", async () => {
        const user = auth.currentUser;

        if (user && user.email) {
            try {
                await sendPasswordResetEmail(auth, user.email);
                alert(`Password reset link sent to ${user.email}`);
            } catch (error) {
                console.error("Error sending reset email:", error);
                alert("Failed to send reset email. Try again later.");
            }
        } else {
            alert("No logged-in user found!");
        }
    });
});
