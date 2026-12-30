// Instagram account that receives bookings.
const INSTAGRAM = "sri_thirumalai_travels77";

const $ = id => document.getElementById(id);
const form = $("trip");
const field = form.elements;

// Menu on small screens
const menu = document.querySelector(".menu");
const nav = $("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));

// Booking message
const pad = n => String(n).padStart(2, "0");
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const showDate = v => v.split("-").reverse().join("-");
const totalDays = () => field.from.value && field.to.value
  ? Math.round((Date.parse(field.to.value) - Date.parse(field.from.value)) / 86400000) + 1 : 0;

function update() {
  field.from.min = today;
  field.to.min = field.from.value || today;
  const days = totalDays();
  const dayText = days > 0 ? `${days} ${days === 1 ? "day" : "days"}` : "";
  $("days").textContent = days < 0 || (days === 0 && field.from.value && field.to.value)
    ? "The To date must be on or after the From date"
    : dayText ? `Total: ${dayText}` : "Select From and To dates to see the total days";
  const place = field.place.value.trim();
  const name = field.name.value.trim();
  $("message").textContent = [
    "Hello 🙏 Sri Thirumalai Travels, I would like to book a trip.",
    `Vehicle: ${field.vehicle.value}`,
    `Trip: ${field.trip.value}`,
    place && `Place: ${place}`,
    field.from.value && `From date: ${showDate(field.from.value)}`,
    field.to.value && `To date: ${showDate(field.to.value)}`,
    dayText && `Total: ${dayText}`,
    field.people.value && `People: ${field.people.value}`,
    name && `Name: ${name}`,
    "Please share the fare and details. Thank you.",
  ].filter(Boolean).join("\n");
}
form.addEventListener("input", update);
update();

// Service, vehicle and place links fill in the form
document.addEventListener("click", event => {
  const link = event.target.closest('a[href="#book"]');
  if (!link) return;
  for (const key of ["vehicle", "trip", "place"]) {
    if (link.dataset[key]) field[key].value = link.dataset[key];
  }
  update();
});

function copy(text) {
  const box = document.createElement("textarea");
  box.value = text;
  box.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(box);
  box.select();
  const ok = document.execCommand("copy");
  box.remove();
  return ok;
}

const problems = {
  place: "Enter where you want to go.",
  from: "Choose a From date from today onwards.",
  to: "Choose a To date on or after the From date.",
  people: "Enter the number of people, from 1 to 60.",
};
field.place.required = field.from.required = true;

form.addEventListener("submit", event => {
  event.preventDefault();
  update();
  const names = Object.keys(problems);
  const ok = n => field[n].checkValidity() && (n !== "place" || field.place.value.trim());
  names.forEach(n => field[n].setAttribute("aria-invalid", String(!ok(n))));
  const bad = names.find(n => !ok(n));
  if (bad) {
    $("status").textContent = problems[bad];
    field[bad].focus();
    return;
  }
  $("status").textContent = copy($("message").textContent)
    ? "Message copied. In the Instagram chat, long-press the message box, tap Paste, then Send."
    : "Your browser did not copy the message. Select the text above, copy it, and paste it in the Instagram chat.";
  window.open(`https://ig.me/m/${INSTAGRAM}`, "_blank", "noopener");
});

// Photo viewer
const viewer = $("viewer");
document.querySelector(".gallery").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const photo = viewer.querySelector("img");
  photo.src = button.dataset.photo;
  photo.alt = button.querySelector("img").alt;
  viewer.showModal();
});
viewer.addEventListener("click", event => {
  if (event.target.tagName !== "IMG") viewer.close();
});
