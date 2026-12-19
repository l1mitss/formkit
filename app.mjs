const $ = (id) => document.getElementById(id);

import "./components.mjs?v=0901c9b2";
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
let fields = [0, 1, 2, 3].map((type) => ({ type })),
  active = 0,
  title = "Workspace settings";
const undo = [];
const form = $("example");
function remember() {
  undo.push(structuredClone({ fields, title, active }));
  if (undo.length > 40) undo.shift();
}
function markup() {
  const counts = {};
  return fields
    .map(({ type, label, options }) => {
      const t = document.createElement("template");
      t.innerHTML = controls[type][1];
      const node = t.content.firstElementChild;
      if (label) node.setAttribute("label", label);
      if (options) node.setAttribute("options", options);
      counts[type] = (counts[type] || 0) + 1;
      if (counts[type] > 1)
        node.setAttribute("name", node.getAttribute("name") + counts[type]);
      return node.outerHTML;
    })
    .join("\n");
}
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
  const html = markup();
  $("code").textContent =
    `<script type="module" src="./components.mjs"></script>
<form style="${props} display:grid; gap:${css.gap}; background:var(--surface); color:var(--type); padding:20px; font-family:system-ui">
  <h2>${title}</h2>
  ${html}
  <button type="submit">Save</button>
</form>`;
}
function render() {
  form.innerHTML =
    "<h2>" +
    title +
    "</h2>" +
    markup() +
    '<button id="submit">Try submission</button><p id="message" role="status"></p>';
  $("count").textContent = fields.length + " fields";
  $("undo").disabled = !undo.length;
  $("outline").replaceChildren();
  fields.forEach((f, i) => {
    const b = document.createElement("button");
    b.textContent =
      i +
      1 +
      "   " +
      (f.label || form.querySelectorAll(".fk")[i].getAttribute("label"));
    b.setAttribute("aria-pressed", active === i);
    b.onclick = () => {
      active = i;
      inspect();
    };
    $("outline").append(b);
  });
  inspect();
  code();
}
function inspect() {
  const node = form.querySelectorAll(".fk")[active];
  [...$("outline").children].forEach((b, i) =>
    b.setAttribute("aria-pressed", active === i),
  );
  $("label").value = node?.getAttribute("label") || "";
  $("label").disabled = $("remove").disabled = !node;
  $("up").disabled = active <= 0;
  $("down").disabled = active >= fields.length - 1;
  $("optLabel").hidden = !node?.hasAttribute("options");
  $("options").value = node?.getAttribute("options") || "";
}
controls.forEach(([name], type) => {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    remember();
    fields.push({ type });
    active = fields.length - 1;
    render();
  };
  $("selection").append(b);
});
for (const key of ["label", "options"])
  $(key).onchange = () => {
    remember();
    fields[active][key] = $(key).value.trim();
    render();
  };
for (const [key, step] of [
  ["up", -1],
  ["down", 1],
])
  $(key).onclick = () => {
    remember();
    const [f] = fields.splice(active, 1);
    active += step;
    fields.splice(active, 0, f);
    render();
  };
$("remove").onclick = () => {
  remember();
  fields.splice(active, 1);
  active = Math.min(active, fields.length - 1);
  render();
};
$("undo").onclick = () => {
  ({ fields, title, active } = undo.pop());
  render();
};
for (const [key, types] of [
  ["settings", [0, 1, 2, 3]],
  ["feedback", [0, 4, 5]],
  ["blank", []],
])
  $(key).onclick = () => {
    remember();
    title = $(key).textContent;
    active = types.length ? 0 : -1;
    fields = types.map((type) => ({ type }));
    render();
  };
for (const id of ["desktop", "mobile"])
  $(id).onclick = () => {
    form.style.maxWidth = id === "mobile" ? "320px" : "100%";
    for (const k of ["desktop", "mobile"])
      $(k).setAttribute("aria-pressed", k === id);
  };
$("download").onclick = () => {
  const a = document.createElement("a");
  a.download = "form.html";
  a.href = URL.createObjectURL(
    new Blob(
      [
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>FormKit</title>',
        $("code").textContent,
      ],
      { type: "text/html" },
    ),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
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
render();
