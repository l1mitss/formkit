// Light DOM keeps browser form validation, FormData and native keyboard handling.
function node(tag, text) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  return el;
}
function install(doc) {
  if (doc.getElementById("fk-styles")) return;
  const sheet = node(
    "style",
    `
.fk {display:grid;gap:7px;line-height:1.4;min-width:0;font-size:14px;font-weight:600;color:var(--type,inherit)}
.fk * {box-sizing:border-box}
.fk :is(input,select,textarea){font:inherit;font-weight:400;accent-color:var(--tone,#ae4128);margin:0}
.fk :is(input[type=text],select,textarea){width:100%;padding:var(--space,10px);border:1px solid var(--edge,#ccc);background:var(--surface,white);color:inherit;border-radius:var(--round,7px)}
.fk :is(input,textarea)::placeholder{color:currentColor;opacity:.65}
.fk fieldset{padding:0;margin:0;border:0;min-width:0}
.fk legend{padding:0 0 7px}
.fk .choices{display:flex;flex-wrap:wrap;gap:5px}
.fk .choices label{position:relative;flex:1;cursor:pointer}
.fk .choices input{position:absolute;opacity:0;width:1px;height:1px}
.fk .choices span{display:block;padding:var(--space,10px) 8px;text-align:center;border:1px solid var(--edge,#ccc);border-radius:var(--round,7px)}
.fk .choices input:checked+span{border-color:var(--tone,#ae4128);color:var(--tone,#ae4128);box-shadow:inset 0 0 0 1px currentColor}
.fk :focus-visible,.fk .choices input:focus-visible+span{outline:3px solid var(--tone,#ae4128);outline-offset:3px}
.fk .toggle{display:flex;align-items:center;justify-content:space-between;cursor:pointer}
.fk input[type=checkbox]{appearance:none;width:42px;height:24px;padding:3px;border:none;border-radius:20px;background:#777;cursor:pointer}
.fk input[type=checkbox]:checked{background:var(--tone,#ae4128)}
.fk input[type=checkbox]:before{content:'';display:block;width:18px;height:18px;border-radius:50%;background:var(--surface,white)}
.fk input[type=checkbox]:checked:before{transform:translateX(18px)}
.fk input[type=range]{width:100%;padding:0}
.fk output{font:13px monospace}
.fk textarea{min-height:100px;resize:vertical}
.fk :user-invalid{border-color:#d62d15}
@media(forced-colors:active){.fk input[type=checkbox]{appearance:auto}.fk .choices input:checked+span{border:3px solid Highlight}}
`,
  );
  sheet.id = "fk-styles";
  doc.head.append(sheet);
}
class Field extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;
    install(this.ownerDocument);
    this.classList.add("fk");
    const type = this.localName.slice(3),
      title =
        this.getAttribute("label") || this.getAttribute("name") || "Field";
    const options = (this.getAttribute("options") || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (type === "choice") {
      const group = node("fieldset"),
        list = node("div");
      list.className = "choices";
      group.append(node("legend", title), list);
      options.forEach((opt, i) => {
        const label = node("label"),
          input = node("input");
        input.type = "radio";
        input.name = this.getAttribute("name") || "choice";
        input.value = opt;
        input.defaultChecked = this.hasAttribute("value")
          ? this.getAttribute("value") === opt
          : i === 0;
        input.disabled = this.hasAttribute("disabled");
        label.append(input, node("span", opt));
        list.append(label);
      });
      this.append(group);
      return;
    }
    const label = node("label", title),
      control = node(
        type === "select" ? "select" : type === "area" ? "textarea" : "input",
      );
    if (type === "select")
      options.forEach((opt) =>
        control.append(
          new Option(opt, opt, opt === this.getAttribute("value")),
        ),
      );
    else if (type === "switch") {
      control.type = "checkbox";
      control.setAttribute("role", "switch");
      label.className = "toggle";
    } else if (type !== "area")
      control.type = type === "range" ? "range" : "text";
    for (const key of [
      "name",
      "disabled",
      "required",
      "placeholder",
      "min",
      "max",
      "step",
      "maxlength",
      "checked",
    ])
      if (this.hasAttribute(key))
        control.setAttribute(key, this.getAttribute(key));
    if (this.hasAttribute("value")) {
      if (type === "area") control.defaultValue = this.getAttribute("value");
      else if (type !== "select")
        control.setAttribute("value", this.getAttribute("value"));
    }
    label.append(control);
    this.append(label);
    if (type === "area" || type === "range") {
      const out = node("output"),
        update = () =>
          (out.value =
            type === "range"
              ? control.value
              : control.value.length + " characters");
      this.append(out);
      control.oninput = update;
      update();
      control.form?.addEventListener("reset", () => queueMicrotask(update), {
        signal: (this.cleanup = new AbortController()).signal,
      });
    }
  }
  disconnectedCallback() {
    this.cleanup?.abort();
  }
}
for (const tag of ["field", "select", "choice", "switch", "range", "area"])
  customElements.define("fk-" + tag, class extends Field {});
