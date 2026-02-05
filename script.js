/* =========================================================
   E-Learning Website JavaScript (Works with your HTML)
   Pages supported:
   - Courses.html  (Buy Now + View More Info + Search filter)
   - Contact.html  (Form validation + save messages)
   - Navbar icons  (Search + User login)
========================================================= */

// -----------------------------
// Helper functions
// -----------------------------
function $(selector) {
  return document.querySelector(selector);
}
function $all(selector) {
  return document.querySelectorAll(selector);
}
function normalize(value) {
  return String(value || "").trim().toLowerCase();
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function load(key, fallback) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}
function createEl(tag, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  return el;
}

// -----------------------------
// Minimal UI styles (JS only)
// -----------------------------
(function injectUIStyles() {
  const style = createEl("style");
  style.textContent = `
    .overlay{
      position:fixed; inset:0;
      background:rgba(0,0,0,.55);
      display:none; align-items:center; justify-content:center;
      padding:18px; z-index:9999;
      font-family: 'Outfit', sans-serif;
    }
    .overlay.show{ display:flex; }
    .modal{
      width:min(560px, 96vw);
      background:#fff; border-radius:16px; padding:24px;
      box-shadow: 0 20px 60px rgba(0,0,0,.25);
      animation: pop .15s ease-out;
    }
    @keyframes pop{ from{transform:scale(.97);opacity:.6} to{transform:scale(1);opacity:1} }
    .modal h2{ margin:0 0 16px; font-size: 1.5rem; color: #1e293b; }
    .modal p{ margin:8px 0; color:#475569; line-height:1.6 }
    .modal input, .modal textarea{
      width:100%; padding:14px; border:1px solid #e2e8f0; border-radius:12px;
      outline:none; margin-top:8px; font-family: inherit;
    }
    .modal input:focus { border-color: #4361ee; }
    
    .modal .actions{ margin-top:20px; display:flex; gap:12px; justify-content:flex-end; flex-wrap:wrap; }
    .mBtn{
      padding:12px 20px; border:none; border-radius:50px; cursor:pointer; font-weight:600; font-size: 0.95rem;
    }
    .mBtn.primary{ background:#4361ee; color:#fff; }
    .mBtn.ghost{ background:#f1f5f9; color:#475569; }

    .toast{
      position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
      padding: 12px 20px; border-radius: 50px; color:#fff; font-weight:600;
      opacity:0; pointer-events:none; transition:.2s;
      z-index: 10000;
      font-family: 'Outfit', sans-serif;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
    }
    .toast.show{ opacity:1; transform: translateX(-50%) translateY(0); }
    .toast.success{ background:#10b981; }
    .toast.error{ background:#ef4444; }

    .enrollBox{
      width: min(1200px, 94vw);
      margin: 40px auto;
      background: #fff;
      padding: 30px;
      border-radius: 16px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    }
    .enrollBox h2{ margin:0 0 20px; font-size: 1.5rem; }
    .enrolledItem{
      display:flex; justify-content:space-between; align-items:center;
      border:1px solid #f1f5f9;
      padding:16px; border-radius:12px;
      margin-bottom:12px;
      background: #f8fafc;
    }
    .removeBtn{
      background:#ef4444; color:#fff; border:none;
      padding:8px 16px; border-radius:8px; cursor:pointer; font-weight:600;
      font-size: 0.85rem;
    }
    .highlightCard{
      outline: 3px solid #4361ee;
      box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.2);
    }
    .dimCard{ opacity: .3; filter: grayscale(1); }
  `;
  document.head.appendChild(style);
})();

// -----------------------------
// Toast messages
// -----------------------------
function showToast(message, type = "success") {
  let toast = $("#toast");
  if (!toast) {
    toast = createEl("div", "toast");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.remove("success", "error");
  toast.classList.add(type, "show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

// -----------------------------
// Modal (Overlay)
// -----------------------------
const overlay = createEl("div", "overlay");
overlay.id = "overlay";
overlay.innerHTML = `<div class="modal" id="modal"></div>`;
document.body.appendChild(overlay);

function openModal(html) {
  $("#modal").innerHTML = html;
  overlay.classList.add("show");
}
function closeModal() {
  overlay.classList.remove("show");
  $("#modal").innerHTML = "";
}

overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// -----------------------------
// Navbar Icons
// -----------------------------
const searchIcon = document.querySelector(".fa-magnifying-glass");
const userIcon = document.querySelector(".fa-user");

// -----------------------------
// User Profile (login/register)
// -----------------------------
function handleUserPopup() {
  const currentUser = load("userProfile", null);

  if (currentUser) {
    openModal(`
      <h2>Welcome, ${currentUser.name}</h2>
      <p><b>Email:</b> ${currentUser.email}</p>
      <p><b>Enrolled courses:</b> ${load("enrolledCourses", []).length}</p>

      <div class="actions">
        <button class="mBtn ghost" id="logoutBtn">Logout</button>
        <button class="mBtn primary" id="closeBtn">Close</button>
      </div>
    `);

    $("#closeBtn").addEventListener("click", closeModal);
    $("#logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("userProfile");
      showToast("Logged out successfully!");
      closeModal();
    });
    return;
  }

  openModal(`
    <h2>Login / Register</h2>
    <input id="userName" type="text" placeholder="Your name" />
    <input id="userEmail" type="email" placeholder="Email" />

    <div class="actions">
      <button class="mBtn ghost" id="closeBtn">Close</button>
      <button class="mBtn primary" id="saveBtn">Save</button>
    </div>
  `);

  $("#closeBtn").addEventListener("click", closeModal);
  $("#saveBtn").addEventListener("click", () => {
    const name = $("#userName").value.trim();
    const email = $("#userEmail").value.trim();

    if (!name) return showToast("Name is required.", "error");
    if (!email || !email.includes("@")) return showToast("Valid email is required.", "error");

    save("userProfile", { name, email });
    showToast("Profile saved!");
    closeModal();
  });
}

if (userIcon) {
  userIcon.style.cursor = "pointer";
  userIcon.addEventListener("click", handleUserPopup);
}

// -----------------------------
// Search popup
// -----------------------------
function handleSearchPopup() {
  openModal(`
    <h2>Search Courses</h2>
    <input id="searchCourseInput" type="text" placeholder="Type course name (e.g., Web Developer)" />

    <div class="actions">
      <button class="mBtn ghost" id="closeBtn">Close</button>
      <button class="mBtn primary" id="goSearchBtn">Search</button>
    </div>
    <p style="font-size:13px;color:#666;margin-top:10px">
      Tip: It will open Courses.html and highlight results.
    </p>
  `);

  $("#closeBtn").addEventListener("click", closeModal);
  $("#goSearchBtn").addEventListener("click", () => {
    const q = normalize($("#searchCourseInput").value);
    if (!q) return showToast("Please type something.", "error");
    localStorage.setItem("courseSearchQuery", q);
    window.location.href = "Courses.html";
  });

  setTimeout(() => $("#searchCourseInput")?.focus(), 50);
}

if (searchIcon) {
  searchIcon.style.cursor = "pointer";
  searchIcon.addEventListener("click", handleSearchPopup);
}

// =========================================================
// COURSES PAGE LOGIC (Courses.html)
// =========================================================
let enrolledCourses = load("enrolledCourses", []);

// Create and show enrolled section under courses
function createEnrollSection() {
  // only create if on Courses page (courses exist)
  const coursesContainer = document.querySelector(".courses");
  if (!coursesContainer) return;

  let box = $("#enrollBox");
  if (!box) {
    box = createEl("div", "enrollBox");
    box.id = "enrollBox";
    box.innerHTML = `
      <h2>My Enrolled Courses</h2>
      <div id="enrolledList"></div>
      <p id="enrolledEmpty" style="color:#666;margin-top:10px"></p>
    `;
    // add after course cards
    coursesContainer.parentNode.insertBefore(box, coursesContainer.nextSibling);
  }
}

function renderEnrolledCourses() {
  const list = $("#enrolledList");
  const empty = $("#enrolledEmpty");
  if (!list || !empty) return;

  list.innerHTML = "";

  if (enrolledCourses.length === 0) {
    empty.textContent = "No enrolled courses yet. Click “Buy Now” to enroll.";
    return;
  }

  empty.textContent = "";

  enrolledCourses.forEach((c, index) => {
    const item = createEl("div", "enrolledItem");
    item.innerHTML = `
      <div>
        <b style="font-size:1.1rem; color:#1e293b;">${c.title}</b><br>
        <span style="color:#64748b;font-size:14px">${c.duration} • ${c.price}</span>
      </div>
      <button class="removeBtn" data-remove="${index}">Remove</button>
    `;
    list.appendChild(item);
  });

  // remove events
  $all("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const i = Number(e.target.getAttribute("data-remove"));
      enrolledCourses.splice(i, 1);
      save("enrolledCourses", enrolledCourses);
      showToast("Course removed.");
      renderEnrolledCourses();
    });
  });
}

function getCourseData(card) {
  // Updated selectors for new layout
  const title = card.querySelector("h3")?.textContent?.trim() || "Course";

  // Try to find duration in meta tags first, fallback to hidden p tags
  let duration = "";
  const metaSpans = card.querySelectorAll(".course-meta span");
  if (metaSpans.length > 0) {
    duration = metaSpans[0].textContent.trim();
  } else {
    duration = card.querySelectorAll("p")[0]?.textContent?.trim() || "";
  }

  // Price is now in .price class
  const price = card.querySelector(".price")?.textContent?.trim() || "";

  return { title, duration, price };
}

function enrollCourse(course) {
  // prevent duplicates
  const exists = enrolledCourses.some((c) => normalize(c.title) === normalize(course.title));
  if (exists) return showToast("You already enrolled in this course.", "error");

  enrolledCourses.push({ ...course, enrolledAt: new Date().toISOString() });
  save("enrolledCourses", enrolledCourses);
  showToast(`Enrolled: ${course.title}`);
  renderEnrolledCourses();
}

function attachCoursesEvents() {
  const courseCards = $all(".course");
  if (!courseCards.length) return;

  createEnrollSection();
  renderEnrolledCourses();

  courseCards.forEach((card) => {
    // Select buttons inside the new footer structure
    const buyBtn = card.querySelector("button");
    const infoLink = card.querySelector(".link");

    if (buyBtn) {
      buyBtn.addEventListener("click", () => {
        const data = getCourseData(card);
        enrollCourse(data);
      });
    }

    if (infoLink) {
      infoLink.style.cursor = "pointer";
      infoLink.addEventListener("click", () => {
        const data = getCourseData(card);

        openModal(`
          <h2>${data.title}</h2>
          <p><b>${data.duration}</b></p>
          <p><b>Price:</b> ${data.price}</p>

          <p style="color:#555">
             Master this subject with our comprehensive curriculum designed by industry experts.
             Includes certificates, project reviews, and mentorship.
          </p>

          <div class="actions">
            <button class="mBtn ghost" id="closeBtn">Close</button>
            <button class="mBtn primary" id="enrollBtn">Enroll Now</button>
          </div>
        `);

        $("#closeBtn").addEventListener("click", closeModal);
        $("#enrollBtn").addEventListener("click", () => {
          enrollCourse(data);
          closeModal();
        });
      });
    }
  });

  // Apply search query highlight from navbar
  const q = localStorage.getItem("courseSearchQuery");
  if (q) {
    localStorage.removeItem("courseSearchQuery");

    let found = false;
    courseCards.forEach((card) => {
      // updated to check h3
      const title = normalize(card.querySelector("h3")?.textContent);
      if (title.includes(normalize(q))) {
        found = true;
        card.classList.add("highlightCard");
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        card.classList.add("dimCard");
      }
    });

    if (found) showToast(`Search result: ${q}`);
    else showToast("No course matched your search.", "error");
  }
}

// =========================================================
// CONTACT PAGE LOGIC (Contact.html)
// =========================================================
function attachContactFormValidation() {
  // Updated selector to match new contact wrapper
  const form = document.querySelector("form");
  if (!form) return;

  // Only run on contact page (simple check: does it have 4 inputs including textarea?)
  if (!document.querySelector(".contact-form-wrapper form") && !document.querySelector(".contact-form form")) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const inputs = form.querySelectorAll("input");
    const textarea = form.querySelector("textarea");

    // Indexes might shift if you added more inputs, but based on new HTML:
    // 0: Name, 1: Email, 2: Subject
    const name = inputs[0]?.value.trim();
    const email = inputs[1]?.value.trim();
    const subject = inputs[2]?.value.trim();
    const message = textarea?.value.trim();

    // Validation (required by project)
    if (!name) return showToast("Name is required!", "error");
    if (!email || !email.includes("@")) return showToast("Enter a valid email!", "error");
    if (!subject) return showToast("Subject is required!", "error");
    if (!message || message.length < 5) return showToast("Message must be at least 5 characters!", "error");

    // Save message to localStorage as array of objects
    let messages = load("contactMessages", []);
    messages.push({
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    });
    save("contactMessages", messages);

    form.reset();
    showToast("Message sent successfully!");
  });
}

// Run everything after page loads
// =========================================================
window.addEventListener("DOMContentLoaded", () => {
  attachCoursesEvents();
  attachContactFormValidation();
});
