export type Fault = {
  id: number;
  title: string;
  wcag: string;
  effect: string;
  fix: string;
  before: string;
  after: string;
  /** The axe rule that reports this fault, or null when axe stays silent. tests/e2e/before.spec.ts checks every entry. */
  axeRule: string | null;
};

// Fault 6 of the plan (focus lost when the command box closes) joins the list together with the command box.
export const FAULTS: Fault[] = [
  {
    id: 1, title: "The table is built from <div> elements", wcag: "1.3.1 Info and Relationships", axeRule: null,
    effect: "A screen reader reads about 200 loose pieces of text per page. Nobody is told that “$4,200” is the fee of a certain permit, and the table navigation keys do nothing.",
    fix: "A native table with a caption, column headers and the permit number as row header.",
    before: `<div class="row"><div>$4,200</div></div>`, after: `<tr><th scope="row">PA-2026-00412</th><td>$4,200</td></tr>`,
  },
  {
    id: 2, title: "Sorting works only with a mouse", wcag: "2.1.1 Keyboard", axeRule: null,
    effect: "People who use a keyboard or a switch cannot sort at all. The header never receives focus.",
    fix: "A real button inside each sortable header. Enter and Space work without extra code.",
    before: `<div onclick="sort('fee')">Fee</div>`, after: `<th scope="col"><button type="button">Fee</button></th>`,
  },
  {
    id: 3, title: "The sort direction is only a picture", wcag: "1.1.1 Non-text Content", axeRule: null,
    effect: "Blind users cannot find out which column is sorted, or in which direction.",
    fix: "The sorted header carries aria-sort. The icon is hidden from screen readers because it adds nothing.",
    before: `<div>Fee <svg>…</svg></div>`, after: `<th scope="col" aria-sort="descending">…</th>`,
  },
  {
    id: 4, title: "The filter menu has no role, name or state", wcag: "4.1.2 Name, Role, Value", axeRule: null,
    effect: "“Filters” is read as plain text. Nothing says that it opens, whether it is open, or which options are ticked. The options cannot be reached by keyboard.",
    fix: "Native details, fieldset and checkbox elements. The browser supplies role, state and keyboard support.",
    before: `<div onclick="toggle()">Harbor</div>`, after: `<label><input type="checkbox" checked> Harbor</label>`,
  },
  {
    id: 5, title: "The focus outline is removed", wcag: "2.4.7 Focus Visible", axeRule: null,
    effect: "Sighted keyboard users press Tab and cannot see where they are.",
    fix: "A 3 px outline on every control, with at least 3:1 contrast.",
    before: `:focus-visible { outline: none; }`, after: `:focus-visible { outline: 3px solid #0b5a78; }`,
  },
  {
    id: 7, title: "New results are not announced", wcag: "4.1.3 Status Messages", axeRule: null,
    effect: "After a filter change a screen reader stays silent. Users must search the page to learn whether anything happened.",
    fix: "A live region announces the result, for example “42 permits found.”",
    before: `<p>Showing 1 to 25 of 42 permits</p>`, after: `<div role="status">42 permits found.</div>`,
  },
  {
    id: 8, title: "Status is only a coloured dot", wcag: "1.4.1 Use of Color", axeRule: null,
    effect: "People who cannot tell the colours apart see identical dots. Screen reader users get an empty cell.",
    fix: "The status is written out. The dot only supports it.",
    before: `<span class="dot green"></span>`, after: `<span class="status">Approved</span>`,
  },
  {
    id: 9, title: "Secondary text is pale grey", wcag: "1.4.3 Contrast (Minimum)", axeRule: "color-contrast",
    effect: "The result count is hard to read with low vision, on a poor screen or in sunlight. Its contrast is about 2.3:1; 4.5:1 is required.",
    fix: "The normal text colour.",
    before: `color: #a3adb2;`, after: `color: #16262e;`,
  },
  {
    id: 10, title: "Tiny remove icons sit against other controls", wcag: "2.5.8 Target Size (Minimum)", axeRule: "target-size",
    effect: "With a tremor or on a phone it is easy to hit “Clear all” instead of the icon beside it, and lose every filter.",
    fix: "Targets of 36 px with space around them. The minimum is 24 px.",
    before: `.remove { width: 16px; height: 16px; }`, after: `.remove { width: 36px; height: 36px; }`,
  },
  {
    id: 11, title: "Remove buttons have no name", wcag: "4.1.2 Name, Role, Value", axeRule: "button-name",
    effect: "A screen reader says only “button”, once per filter. Voice control users have no name to speak.",
    fix: "Each button names its filter.",
    before: `<button><svg>…</svg></button>`, after: `<button aria-label="Remove filter: District Harbor">`,
  },
];
