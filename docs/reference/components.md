# Components reference

Switching between layers is a change of import and element name. Each layer's setup is in [Angular Material](../ui-layers/material.md) and [Tailwind CSS](../ui-layers/tailwind.md).

## The four components

| Package | Class | Element |
|---------|-------|---------|
| `@pidrang/material` | `ResourceTable<T>` | `pidrang-material-resource-table` |
| | `ResourceForm<T>` | `pidrang-material-resource-form` |
| `@pidrang/tailwind` | `ResourceTable<T>` | `pidrang-tailwind-resource-table` |
| | `ResourceForm<T>` | `pidrang-tailwind-resource-form` |

## ResourceTable

Inputs and outputs:

| Input / Output | Type | Required | What it does |
|----------------|------|----------|-------------|
| `fields` | `Field[]` | Yes | Columns to display, one data column per entry, in order. The table does not read `hidden`: the caller filters those fields out, as the list page of [Write the pages yourself](../manual-setup.md) does. Source: `libs/material/src/lib/resource-table/resource-table.ts` line 21 (Material); Tailwind equivalent at `libs/tailwind/src/lib/resource-table/resource-table.ts` line 17. |
| `data` | `T[]` | Yes | Rows to render. Source: same file, line 22; Tailwind equivalent at `libs/tailwind/src/lib/resource-table/resource-table.ts` line 18. |
| `sort` | `Sorter \| null \| undefined` | No (default `undefined`) | Turns sorting on and says which column the table shows as sorted. `undefined`, the default when the input is not bound, renders no sort header and no `aria-sort`, so a table whose caller does not handle `sortChange` never offers a sort it cannot apply. `null` makes every field without `sortable: false` sortable, with no column shown as sorted, whatever order the rows come in. A `Sorter` shows that column sorted in that direction. Source: `libs/material/src/lib/resource-table/resource-table.ts` line 24; Tailwind equivalent at `libs/tailwind/src/lib/resource-table/resource-table.ts` line 20. |
| `sortChange` | `Sorter \| null` | Output | Emitted on a click, Enter or Space on a sort header: `{ field, order: 'asc' }` for a new column, then `'desc'`, then `null`. The table does not sort `data` itself: the caller loads the rows in that order and passes the new value back to `sort`. Source: same file, line 25; Tailwind equivalent at `libs/tailwind/src/lib/resource-table/resource-table.ts` line 21. |

Projected `#actions`: a `TemplateRef<{ $implicit: T }>` rendered as the last column with an `Actions` header. The `$implicit` context variable gives access to the current row object. A data column named `actions` keeps its own column alongside the projected one — column names are internal identifiers (`field-0`, `field-1`, …) so no collision is possible. Source: `libs/material/src/lib/resource-table/resource-table.ts` line 23; `docs/design-notes.md` line 89.

Mat table columns use positional names (`field-N`) rather than field names for identification, avoiding the duplicate-column error that would occur if a data column were named `actions` (colliding with the projected actions column).

Sort headers appear only when `sort` is bound. In Material, a sortable column then renders `mat-sort-header` with the field name as its id, inside a `matSort` table: the header holds a `role="button"` element that takes focus, Enter and Space sort, and the `th` carries `aria-sort` (`ascending`, `descending`, or `none` when not sorted). A field with `sortable: false`, and the `Actions` column, render a plain header without `aria-sort`.

In Tailwind, a sortable header holds a native `<button type="button">` with the label and an arrow hidden from assistive technology (`↑` or `↓` on the sorted column, a neutral `⇅` on the others), and the `th` carries the same `aria-sort` values.

The table sits in a scroll container of its own: a `div` with `overflow-x: auto`, `role="region"`, `tabindex="0"` and `aria-label="Resource table"`. On a narrow screen only the table scrolls sideways, so the page stays in place and the `Actions` column is reachable by scrolling the table, and a keyboard user can focus the container even when no row has a focusable element. On a wide screen the container never scrolls and the table keeps the full width of its parent. Source: `libs/material/src/lib/resource-table/resource-table.html` and `resource-table.css`; `libs/tailwind/src/lib/resource-table/resource-table.html`.

A valid `timestamp` value is shown with Angular's `DatePipe` in the `medium` format, such as `Nov 6, 2026, 7:43:23 AM`, in the time zone of the browser and the locale of the app. A value that is not a valid timestamp is shown as it is. The cell's `title` keeps the raw value.

Long values in a data cell stay on one line, cut at 12rem with an ellipsis, and the full value is in the cell's `title`; the Show page renders the whole value. Cells align to the top, the actions column is not truncated and does not wrap, so its buttons stay on one line. Source: `libs/material/src/lib/resource-table/resource-table.css` and `resource-table.html`; `libs/tailwind/src/lib/resource-table/resource-table.html`.

## ResourceForm

Inputs and outputs:

| Input / Output | Type | Required | What it does |
|----------------|------|----------|-------------|
| `mode` | `'create' \| 'edit'` | Yes | Form mode — determines validation rules and what `save` emits. Source: `libs/material/src/lib/resource-form/resource-form.ts` line 57. |
| `fields` | `Field[]` | Yes | Fields to render — one input per editable (non-`readOnly`) field. Source: same file, line 58. |
| `value` | `T` | Yes | Draft values bound through a linkedSignal never mutating the caller's input. Source: same file, line 59. |
| `pending` | `boolean` | No (default `false`) | While true the form disables submit and ignores further submissions. Source: same file, line 60. |
| `(save)` | `` `output<Partial<T>>()` `` | — | Emits when the user submits — only fields actually changed, filtered through `buildResourcePayload`. Source: same file, line 61. |

Behaviour:

| Behaviour | When |
|-----------|------|
| Only changed fields are sent in `save`. Unchanged fields are dropped from the payload so the server's own default or `NULL` applies instead of a client placeholder. | Always. Source: `libs/core/src/lib/resource-form-payload.ts` lines 34–48 (`buildResourcePayload`). |
| On create, a `boolean` or `number` without `hasDefault` sends the value shown (unchecked checkbox = `false`, empty number input = `0`). | Create mode only. Source: same file, lines 15–23 (`isShownValueSentOnCreate`). |
| On edit, `save` emits nothing when nothing changed. | Edit mode with no dirty fields. Source: `resource-form.ts` lines 142–144. |
| `readOnly` fields are neither rendered nor sent. | Always. Source: same file, line 77 (`editableFields`). |
| Validation by type with format patterns for `date`, `timestamp`, `time`, `numeric`. An empty input on those types blocks submit unless `nullable: true`. | Always. Source: `libs/core/src/lib/field-presentation.ts` lines 18–25 (pattern), lines 36–41 (empty means no value), `resource-form.ts` lines 90–96 (`isRequiredWhenEmpty`). |
| Submit blocked while invalid. In create mode, blocking starts immediately; in edit mode only after the field is touched and dirty + invalid. | Depends on `shouldBlockSubmit(mode, dirty, invalid)`. Source: `libs/core/src/lib/resource-form-payload.ts` lines 50–56. |

`ResourceForm` is remounted per resource and per record (via `@for (r of [key]; track r)` keyed on resource name or `` `${resource()}:${id()}` ``) so Signal Forms do not carry stale dirty state across navigations. Source: `docs/design-notes.md` line 107.

## Choosing a layer

[UI layers](../ui-layers/index.md) compares Material and Tailwind and says what the generator writes for each one.
