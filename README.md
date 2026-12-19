# FormKit

Six dependency-free form elements with native validation and form submission. Adjust the theme, spacing and corner radius, then copy the resulting markup.

[Open the interactive demo](https://l1mitss.github.io/formkit/?v=0901c9b2) · [Amar Sultan](https://github.com/l1mitss)

[![FormKit demo preview](preview.webp)](https://l1mitss.github.io/formkit/?v=0901c9b2)

## Try it

Start with a template or a blank form. Insert controls, select a field in the outline to rename it or change its choices, then reorder or remove fields. Undo restores the last structural edit. Editing the structure resets preview values. Switch between desktop and mobile widths before exporting. Serve the exported HTML alongside [components.mjs](components.mjs).

## Use a component

Copy [components.mjs](components.mjs) into a static project. No bundler or framework is needed.

```html
<script type="module" src="./components.mjs"></script>
<form>
  <fk-field name="display" label="Display name" required></fk-field>
  <fk-choice name="digest" label="Digest" options="Daily,Weekly,Never"></fk-choice>
  <fk-switch name="news" label="Product updates"></fk-switch>
</form>
```

Each element builds native controls in the light DOM. The browser handles tab order, radio groups, FormData, required fields and form reset. The playground intercepts submission locally. The snippets leave submission handling to your application.

| Element | Native control | Options |
| --- | --- | --- |
| fk-field | Text input | placeholder, maxlength, required |
| fk-select | Select | comma-separated options and value |
| fk-choice | Radio group | comma-separated options and value |
| fk-switch | Checkbox | checked, value |
| fk-range | Range | min, max, step, value |
| fk-area | Textarea | maxlength, placeholder, value |

Use unique names per group. Attributes are read on first connection. Use the native child controls for later changes. The stylesheet is scoped by the .fk class. The playground exports the CSS variables for each theme.

## Test

Run `python3 -m http.server 8000` in this directory. In another terminal, install Playwright with `npm install --no-save playwright`, then run `npx playwright install chromium` and `node test.mjs`. The browser test covers input validation, keyboard interaction, submitted values, counters and generated code.
