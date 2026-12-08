import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
apiKey: "AIzaSyBngmO8gHPcZsMxLrZJk07gfxUao_H9yeE",
authDomain: "tutorratings.firebaseapp.com",
projectId: "tutorratings",
storageBucket: "tutorratings.firebasestorage.app",
messagingSenderId: "753775630258",
appId: "1:753775630258:web:84956137b6170c8496b6ab"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const reviewsRef = collection(db, "reviews");

const ratingSection = document.getElementById("ratingSystem");
const form = document.getElementById("reviewForm");
const avgEl = document.getElementById("avgScore");
const listEl = document.getElementById("ratingsList");

const scrollItems = document.querySelectorAll(".listButton");
const detailTitle = document.querySelector("#detailTitle");
const detailDesc = document.querySelector("#detailDesc");
const detailContact = document.querySelector("#detailContact");

let currentTutorId = null;

async function loadReviews(tutorId){
    avgEl.textContent = ". . .";
    listEl.innerHTML = "";

    const q = query(
        reviewsRef,
        where("tutorId", "==", tutorId),
        orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);

    if(currentTutorId !== tutorId) return;

    let total = 0;

snapshot.forEach((doc) =>{
    const data = doc.data();
    total += data.rating;

    const card = document.createElement("div");
    card.style.cssText = "border-top: 1px solid #ddd; padding: 8px 0;";

    const stars = document.createElement("strong");
    stars.textContent = "★".repeat(data.rating) + "☆".repeat(5-data.rating);

    const text = document.createElement("p");
    text.style.margin = "4px 0 0";
    text.textContent = data.comment;

    card.append(stars, text);
    listEl.appendChild(card);
});

avgEl.textContent = snapshot.size ? (total / snapshot.size).toFixed(1) + " / 5 (" + snapshot.size + " reviews)" : "no ratings yet";

}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if(!currentTutorId) return;

    const rating = Number(document.getElementById("starIn").value);
    const comment = document.getElementById("commentIn").value.trim();
    if (!comment) return;
    
    await addDoc(reviewsRef, {
        tutorId: currentTutorId,
        rating,
        comment,
        createdAt: serverTimestamp()
    });

    form.reset();
    await loadReviews(currentTutorId);
});

scrollItems.forEach(item => {
    item.addEventListener("click", () => {
        scrollItems.forEach(btn => btn.classList.remove("active"));
        item.classList.add("active");

        detailTitle.textContent = item.getAttribute("data-title");
        detailDesc.textContent = item.getAttribute("data-desc");
        detailContact.textContent = item.getAttribute("data-contact");

        currentTutorId = item.getAttribute("data-id");
        ratingSection.style.display = "block";
        form.reset();
        loadReviews(currentTutorId);
    });
});