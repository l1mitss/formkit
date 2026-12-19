const $ = (id) => document.getElementById(id);

import "./components.mjs";
const controls = [
  [
    "Text field",
    '<fk-field label="Display name" name="display" placeholder="Alex Morgan" required></fk-field>',
  ],
  [
    "Select menu",
    '<fk-select label="Default view" name="view" options="Overview, Activity, Reports"></fk-select>',
  ],
  [
    "Segmented choice",
    '<fk-choice label="Email digest" name="digest" options="Daily, Weekly, Never"></fk-choice>',
  ],
  [
    "Switch",
    '<fk-switch label="Product updates" name="updates" checked></fk-switch>',
  ],
  [
    "Range slider",
    '<fk-range label="Daily limit" name="limit" min="1" max="10" value="4"></fk-range>',
  ],
  [
    "Text area",
    '<fk-area label="Notes" name="notes" placeholder="Anything else?" maxlength="160"></fk-area>',
  ],
];
let selected = 0;
const form = $("example");
function code() {
  const css = getComputedStyle(form);
  const props = [
    "--type",
    "--surface",
    "--edge",
    "--tone",
    "--round",
    "--space",
  ]
    .map((k) => k + ": " + css.getPropertyValue(k).trim() + ";")
    .join(" ");
  const html = selected
    ? controls[selected - 1][1]
    : controls
        .slice(0, 4)
        .map((v) => v[1])
        .join("\n  ");
  $("code").textContent =
    `<script type="module" src="./components.mjs"></script>
<form style="${props} display:grid; gap:${css.gap}; background:var(--surface); color:var(--type); padding:20px; font-family:system-ui">
  ${html}
  <button type="submit">Save</button>
</form>`;
}
function choose(i) {
  selected = i;
  Array.from($("selection").children).forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
  form.innerHTML =
    "<h2>" +
    (i ? controls[i - 1][0] : "Workspace settings") +
    "</h2>" +
    (i
      ? controls[i - 1][1]
      : controls
          .slice(0, 4)
          .map((v) => v[1])
          .join("")) +
    '<button id="submit">Try submission</button><p id="message" role="status"></p>';
  code();
}
["Full example", ...controls.map((v) => v[0])].forEach((title, i) => {
  const b = document.createElement("button");
  b.textContent = title;
  b.onclick = () => choose(i);
  $("selection").append(b);
});
form.onsubmit = (e) => {
  e.preventDefault();
  const values = [...new FormData(form)].map(([k, v]) => k + " = " + v);
  $("message").textContent =
    "Local preview · " + (values.join(" · ") || "No values submitted");
};
form.addEventListener(
  "invalid",
  () => {
    $("message").textContent = "Check the highlighted field.";
  },
  true,
);
for (const k of ["dark", "compact"])
  $(k).onclick = () => {
    $(k).setAttribute("aria-pressed", form.classList.toggle(k));
    code();
  };
$("radius").oninput = () => {
  form.style.setProperty("--round", $("radius").value + "px");
  $("radiusValue").value = $("radius").value + " px";
  code();
};
$("reset").onclick = () => {
  form.className = "";
  $("dark").setAttribute("aria-pressed", false);
  $("compact").setAttribute("aria-pressed", false);
  $("radius").value = 8;
  $("radius").oninput();
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("code").textContent);
    $("copy").textContent = "Copied";
  } catch {
    const r = document.createRange();
    r.selectNodeContents($("code"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    $("copy").textContent = "Code selected";
  }
  setTimeout(() => ($("copy").textContent = "Copy code"), 1800);
};
choose(0);
