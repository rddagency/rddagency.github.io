const menu = document.querySelector("#menu"),
  nav = document.querySelector("nav"),
  dropdown = nav.querySelector("details");
function closeNav() {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  dropdown.open = false;
}
menu.onclick = () => menu.setAttribute("aria-expanded", nav.classList.toggle("open"));
document.addEventListener("click", (e) => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) closeNav();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav();
});
const form = document.querySelector("#contact"),
  calc = document.querySelector("#calculator");
if (form) {
  const field = form.elements.topic,
    topic = new URLSearchParams(location.search).get("topic");
  if (Array.from(field.options).some((o) => o.value === topic)) field.value = topic;
  form.onsubmit = (e) => {
    e.preventDefault();
    const { person, email, company, topic, brief } = Object.fromEntries(new FormData(form));
    const address =
      (topic === "Incident Response" ? "ir" : topic === "Government and defense" ? "gov" : "enterprise") +
      "@rddagency.com";
    form.querySelector("output").textContent =
      "Send the draft in your email app. If it didn’t open, email " + address + " directly.";
    location.href =
      "mailto:" +
      address +
      "?subject=" +
      encodeURIComponent(topic) +
      "&body=" +
      encodeURIComponent([person, company, email, "", brief].join("\n"));
  };
}
if (calc) {
  calc.oninput = () => {
    const [loss, chance, reduction] = Array.from(calc.querySelectorAll("input"), (x) => Number(x.value));
    const net = (loss * chance * reduction) / 10000 - 114000;
    calc.querySelector("output").textContent = calc.checkValidity()
      ? "Annual net savings " +
        net.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }) +
        " · ROI " +
        (net / 1140).toFixed(1) +
        "%"
      : "Enter a valid loss and percentages between 0 and 100.";
  };
  calc.oninput();
}
const need = document.querySelector("#need");
if (need) {
  const show = () =>
    document.querySelectorAll(".match").forEach((panel, i) => (panel.hidden = i !== need.selectedIndex));
  need.addEventListener("change", show);
  show();
}
const list = document.querySelector(".checklist");
if (list)
  list.onchange = () =>
    (list.querySelector("output").textContent =
      list.querySelectorAll(":checked").length + " of " + list.querySelectorAll("input").length + " ready");

// Retain folder URLs on the web and support direct offline previews.
if (location.protocol === "file:") {
  for (const a of document.querySelectorAll("a[href]")) {
    const target = new URL(a.href);
    if (target.protocol === "file:" && target.pathname.endsWith("/")) {
      target.pathname += "index.html";
      a.href = target.href;
    }
  }
}
document.querySelector("[data-print]")?.addEventListener("click", () => window.print());
const anchors = Array.from(document.querySelectorAll(".jump a"));
if (anchors.length) {
  const sections = anchors.map((a) => document.getElementById(a.hash.slice(1)));
  const checklist = document.querySelector("#prepare");
  checklist.dataset.title = document.querySelector("h1").innerText.replace(/\s+\./, ".");
  function updateJump() {
    let current = 0;
    sections.forEach((s, i) => {
      if (s.getBoundingClientRect().top < 120) current = i;
    });
    anchors.forEach((a, i) => {
      if (i === current) {
        if (!a.hasAttribute("aria-current")) {
          a.setAttribute("aria-current", "location");
          a.parentElement.scrollLeft = a.offsetLeft - a.parentElement.offsetLeft - 18;
        }
      } else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateJump, { passive: true });
  updateJump();
}
