let notes = JSON.parse(localStorage.getItem("notes")) || [];

function save() {
  localStorage.setItem("notes", JSON.stringify(notes));
}

function getTextColor(bg) {
  let c = bg.substring(1);
  let r = parseInt(c.substr(0,2),16);
  let g = parseInt(c.substr(2,2),16);
  let b = parseInt(c.substr(4,2),16);
  let brightness = (r*299 + g*587 + b*114)/1000;
  return brightness > 150 ? "#000" : "#fff";
}

function addNote() {
  const title = document.getElementById("title").value.trim();
  const desc = document.getElementById("desc").value.trim();
  const date = document.getElementById("date").value;
  const color = document.getElementById("colorInput").value || "#ffffff";
  const file = document.getElementById("image").files[0];

  if (!title && !desc) return alert("Write something!");

  if (file) {
    const reader = new FileReader();
    reader.onload = e => {
      createNote(title, desc, date, color, e.target.result);
      clearInputs(); // <-- Clear inputs after note added
    };
    reader.readAsDataURL(file);
  } else {
    createNote(title, desc, date, color, null);
    clearInputs(); // <-- Clear inputs after note added
  }
}

// ✅ Add this helper function
function clearInputs() {
  document.getElementById("title").value = "";
  document.getElementById("desc").value = "";
  document.getElementById("date").value = "";
  document.getElementById("image").value = "";
  document.getElementById("colorInput").value = "#ffffff";
  // Reset rainbow button background
  const colorBtn = document.getElementById("colorBtn");
  if(colorBtn) colorBtn.style.background = "linear-gradient(25deg, #ffadad, #ffd6a5, #fdffb6, #caffbf, #9bf6ff, #bdb2ff)";
}

function createNote(title, desc, date, color, image) {
  notes.push({
    id: Date.now(),
    title,
    desc,
    date,
    color,
    image,
    pin: false,
    created: new Date().toLocaleString()
  });

  render();
}

function render(list = notes) {
  const container = document.getElementById("notes");
  container.innerHTML = "";

  list.sort((a, b) => b.pin - a.pin);

  list.forEach(n => {
    const bg = n.color || "#fff";
    const textColor = getTextColor(bg);

    const div = document.createElement("div");
    div.className = "card";
    div.style.background = bg;
    div.style.color = textColor;

    div.innerHTML = `
      <div class="pin-btn" onclick="togglePin(event, ${n.id})">
        ${n.pin ? "📌" : "📍"}
      </div>
      <h3>${n.title || "No Title"}</h3>
    `;

    div.onclick = () => openModal(n.id);

    container.appendChild(div);
  });

  save();
}

function togglePin(e, id) {
  e.stopPropagation();
  const n = notes.find(x => x.id === id);
  n.pin = !n.pin;
  render();
}

function openModal(id) {
  const n = notes.find(x => x.id === id);
  const modal = document.getElementById("modal");
  const content = document.getElementById("modalContent");

  const bg = n.color || "#ffffff";
  const textColor = getTextColor(bg);

  content.style.background = bg;
  content.style.color = textColor;

  content.innerHTML = `
    <h2>${n.title}</h2>
    <p>${n.desc}</p>

    ${n.image ? `<img src="${n.image}" style="width:100%; border-radius:8px;">` : ""}

    <p>📅 ${n.date || "No date"}</p>
    <p>⏱ ${n.created}</p>

    <button onclick="edit(${n.id})">Edit</button>
    <button onclick="removeNote(${n.id})">Delete</button>
    <button onclick="closeModal()">Close</button>
  `;

  modal.style.display = "flex";
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}

function removeNote(id) {
  notes = notes.filter(n => n.id !== id);
  closeModal();
  render();
}

function edit(id) {
  const n = notes.find(x => x.id === id);

  const title = prompt("Edit title:", n.title);
  const desc = prompt("Edit description:", n.desc);

  if (title !== null) n.title = title;
  if (desc !== null) n.desc = desc;

  closeModal();
  render();
}

function searchNotes() {
  const q = document.getElementById("search").value.toLowerCase();

  const filtered = notes.filter(n =>
    (n.title + n.desc).toLowerCase().includes(q)
  );

  render(filtered);
}

function clearAll() {
  if (confirm("Delete all notes?")) {
    notes = [];
    render();
  }
}

function quickNote() {
  const text = prompt("Quick note:");
  if (!text) return;

  notes.push({
    id: Date.now(),
    title: "⚡ Quick",
    desc: text,
    created: new Date().toLocaleString()
  });

  render();
}

render();

// Make rainbow button open hidden color picker
const colorBtn = document.getElementById("colorBtn");
const colorInput = document.getElementById("colorInput");

colorBtn.addEventListener("click", () => colorInput.click());

// Optional: Show selected color on button background
colorInput.addEventListener("input", () => {
  colorBtn.style.background = colorInput.value;
});