// Instagram account that receives bookings.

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

// Destination board
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const places = document.querySelectorAll(".route button");
const roll = (el, from, to) => calm.matches ? null
  : el.animate([{ transform: `translateY(${from})` }, { transform: `translateY(${to})` }], { duration: 220, easing: "ease-in-out" });
let turn = 0;
async function showOnBoard(place, note) {
  const mine = ++turn;
  const lines = [$("board-place"), $("board-note")];
  await Promise.all(lines.map(el => roll(el, "0", "-160%")?.finished));
  if (mine !== turn) return;
  lines[0].textContent = place;
  lines[1].textContent = note;
  lines.forEach(el => roll(el, "160%", "0"));
}
places.forEach(button => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    places.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    field.trip.value = button.dataset.trip;
    field.place.value = button.dataset.place;
    update();
    showOnBoard(button.dataset.place, button.dataset.note);
  });
});

// Quick booking on the home section
$("quick").addEventListener("submit", event => {
  event.preventDefault();
  const place = $("quick-place").value.trim();
  if (place) field.place.value = place;
  update();
  $("book").scrollIntoView();
  (place ? field.from : field.place).focus({ preventScroll: true });
});

// Two ways to copy, because browsers inside apps such as Instagram often block one of them
async function copy(text) {
  const box = document.createElement("textarea");
  box.value = text;
  box.readOnly = true;
  box.style.cssText = "position:fixed;top:0;left:0;font-size:16px;opacity:0";
  document.body.append(box);
  box.focus({ preventScroll: true });
  box.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  box.remove();
  try {
    const wait = new Promise((_, fail) => setTimeout(fail, 1500));
    await Promise.race([navigator.clipboard.writeText(text), wait]);
    ok = true;
  } catch {}
  return ok;
}

// Instagram's own browser opens the chat better in the same tab
const chat = $("chat");
const inInstagram = /Instagram/i.test(navigator.userAgent);
if (inInstagram) chat.removeAttribute("target");
form.addEventListener("input", () => {
  if (chat.hidden) return;
  chat.hidden = true;
  $("status").textContent = "You changed the details. Copy the message again.";
});

const problems = {
  place: "Enter where you want to go.",
  from: "Choose a From date from today onwards.",
  to: "Choose a To date on or after the From date.",
  people: "Enter the number of people, from 1 to 60.",
};
field.place.required = field.from.required = true;

// Shows what is missing; true when the booking can be sent
function ready() {
  update();
  const names = Object.keys(problems);
  const ok = n => field[n].checkValidity() && (n !== "place" || field.place.value.trim());
  names.forEach(n => field[n].setAttribute("aria-invalid", String(!ok(n))));
  const bad = names.find(n => !ok(n));
  if (bad) {
    $("status").textContent = problems[bad];
    field[bad].focus();
  }
  return !bad;
}

// WhatsApp number with country code, digits only
const WHATSAPP = "919688072057";
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!ready()) return;
  const link = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent($("message").textContent)}`;
  $("status").textContent = "WhatsApp is opening with your message. Tap Send to finish your booking.";
  if (!calm.matches) {
    const go = form.querySelector(".go");
    go.querySelector("svg").animate([{ transform: "translateX(-80px)" }, { transform: `translateX(${go.offsetWidth + 20}px)` }], { duration: 1400, easing: "ease-in" });
    go.querySelector("span").animate([{ opacity: 1 }, { opacity: .15, offset: .2 }, { opacity: .15, offset: .8 }, { opacity: 1 }], 1500);
  }
  if (inInstagram) location.href = link;
  else window.open(link, "_blank", "noopener");
});

$("insta").addEventListener("click", async () => {
  if (!ready()) return;
  const message = $("message");
  const copied = await copy(message.textContent);
  chat.hidden = false;
  if (copied) {
    $("status").textContent = "Message copied. Paste it in the Instagram chat and tap Send. If the chat did not open, tap the button below.";
    if (inInstagram) location.href = chat.href;
    else window.open(chat.href, "_blank", "noopener");
  } else {
    getSelection().selectAllChildren(message);
    $("status").textContent = "This browser blocked copying. Long-press the message above, tap Copy, then open the chat and paste it.";
  }
  // Keep the message, the note and the chat button together on screen
  requestAnimationFrame(() => (copied ? chat : message).scrollIntoView({ block: copied ? "nearest" : "start" }));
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

// The small van in the header drives as the visitor scrolls
let waiting = false;
function drive() {
  waiting = false;
  const root = document.documentElement;
  const length = root.scrollHeight - innerHeight;
  root.style.setProperty("--p", length > 0 ? Math.min(1, Math.max(0, scrollY / length)).toFixed(4) : 0);
}
function askDrive() {
  if (!waiting) { waiting = true; requestAnimationFrame(drive); }
}
addEventListener("scroll", askDrive, { passive: true });
addEventListener("resize", askDrive);
drive();

// Vehicles pull in and safety icons draw once
const watcher = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) { entry.target.classList.add("seen"); watcher.unobserve(entry.target); }
  }
}, { threshold: .25 });
document.querySelectorAll(".vehicle, .safety li").forEach(el => watcher.observe(el));

// The 3D letters lean with the mouse
const heroBox = document.querySelector(".hero");
heroBox.addEventListener("pointermove", event => {
  if (calm.matches || event.pointerType !== "mouse") return;
  heroBox.style.setProperty("--x", ((.5 - event.clientX / innerWidth) * 1.6).toFixed(2));
});

// Pause the driving scene: by button, or while it is off screen
const scene = document.querySelector(".drive");
const pause = scene.querySelector(".pause");
let paused = false, visible = true;
const setScene = () => scene.classList.toggle("stopped", paused || !visible);
pause.addEventListener("click", () => {
  paused = !paused;
  pause.textContent = paused ? "Play" : "Pause";
  pause.setAttribute("aria-label", pause.textContent + " animation");
  setScene();
});
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; setScene(); }).observe(scene);
