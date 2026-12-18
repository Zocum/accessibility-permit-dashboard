import { useId, useRef, useState, type FormEvent, type RefObject } from "react";
import type { Bound, DateFilter, Filters } from "../lib/filters.ts";
import { DISTRICT_LABEL, PERIOD_LABEL, STATUS_LABEL, TYPE_LABEL } from "../lib/labels.ts";
import { parseAmount } from "../lib/url-state.ts";
import { DISTRICT, PERIOD, STATUS, TYPE, type Period } from "../lib/values.ts";

type Props = { filters: Filters; onChange: (next: Filters) => void; toggleRef: RefObject<HTMLElement | null> };

export function FilterPanel({ filters, onChange, toggleRef }: Props) {
  return (
    <details className="filters">
      <summary ref={toggleRef}>Filters</summary>
      <div className="filter-groups">
        <CheckGroup legend="Status" all={STATUS} labels={STATUS_LABEL} selected={filters.status} onChange={(status) => onChange({ ...filters, status })}>
          <label className="check">
            <input type="checkbox" checked={filters.overdue} onChange={(e) => onChange({ ...filters, overdue: e.target.checked })} />
            Overdue only
          </label>
        </CheckGroup>
        <CheckGroup legend="Type" all={TYPE} labels={TYPE_LABEL} selected={filters.type} onChange={(type) => onChange({ ...filters, type })} />
        <CheckGroup legend="District" all={DISTRICT} labels={DISTRICT_LABEL} selected={filters.district} onChange={(district) => onChange({ ...filters, district })} />
        <DatesAndFees filters={filters} onChange={onChange} />
      </div>
    </details>
  );
}

function CheckGroup<T extends string>({ legend, all, labels, selected, onChange, children }: {
  legend: string; all: readonly T[]; labels: Record<T, string>; selected: T[];
  onChange: (next: T[]) => void; children?: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      {all.map((value) => (
        <label key={value} className="check">
          <input
            type="checkbox"
            checked={selected.includes(value)}
            onChange={(e) => onChange(all.filter((v) => (v === value ? e.target.checked : selected.includes(v))))}
          />
          {labels[value]}
        </label>
      ))}
      {children}
    </fieldset>
  );
}

type DateDraft = { mode: "" | "range" | Period; from: string; to: string };
type Draft = { submitted: DateDraft; due: DateDraft; feeMin: string; feeMax: string };
type Errors = Partial<Record<keyof Draft, string>>;

const dateDraft = (f: DateFilter | null): DateDraft =>
  !f ? { mode: "", from: "", to: "" }
  : f.kind === "period" ? { mode: f.period, from: "", to: "" }
  : { mode: "range", from: f.from ?? "", to: f.to ?? "" };

const toDraft = (f: Filters): Draft => ({
  submitted: dateDraft(f.submitted), due: dateDraft(f.due),
  feeMin: f.feeMin ? String(f.feeMin.amount) : "", feeMax: f.feeMax ? String(f.feeMax.amount) : "",
});

/** Typed values apply together on a button press, so the page never shifts while someone is typing. */
export function DatesAndFees({ filters, onChange }: Pick<Props, "filters" | "onChange">) {
  const saved = JSON.stringify(toDraft(filters));
  const [seen, setSeen] = useState(saved);
  const [draft, setDraft] = useState<Draft>(() => toDraft(filters));
  const [errors, setErrors] = useState<Errors>({});
  const form = useRef<HTMLFormElement>(null);
  if (seen !== saved) { // a chip, the Back button or a link changed the filters
    setSeen(saved);
    setDraft(toDraft(filters));
    setErrors({});
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found: Errors = {};
    const date = (key: "submitted" | "due"): DateFilter | null => {
      const { mode, from, to } = draft[key];
      if (mode === "") return null;
      if (mode !== "range") return { kind: "period", period: mode };
      if (!from && !to) found[key] = "Enter a start date, an end date or both.";
      else if (from && to && from > to) found[key] = "The start date must not be after the end date.";
      return { kind: "range", from: from || null, to: to || null };
    };
    const fee = (key: "feeMin" | "feeMax"): Bound | null => {
      const raw = draft[key].replace(/[$,\s]/g, "");
      if (!raw) return null;
      const amount = parseAmount(raw);
      if (amount === null) found[key] = "Enter an amount in dollars, for example 5000.";
      return { amount: amount ?? 0, inclusive: filters[key]?.inclusive ?? true };
    };
    const next = { ...filters, submitted: date("submitted"), due: date("due"), feeMin: fee("feeMin"), feeMax: fee("feeMax") };
    if (!found.feeMin && !found.feeMax && next.feeMin && next.feeMax && next.feeMin.amount > next.feeMax.amount) {
      found.feeMax = "The highest fee must not be below the lowest fee.";
    }
    setErrors(found);
    const firstError = (["submitted", "due", "feeMin", "feeMax"] as const).find((key) => found[key]);
    if (firstError) form.current?.querySelector<HTMLElement>(`[data-field="${firstError}"]`)?.focus();
    else onChange(next);
  }

  return (
    <form ref={form} className="typed-filters" aria-label="Dates and fees" onSubmit={submit} noValidate>
      <DateField name="submitted" label="Submitted" value={draft.submitted} error={errors.submitted} onChange={(submitted) => setDraft({ ...draft, submitted })} />
      <DateField name="due" label="Due" value={draft.due} error={errors.due} onChange={(due) => setDraft({ ...draft, due })} />
      <div className="field-row">
        <Field name="feeMin" label={filters.feeMin?.inclusive === false ? "Fee over ($)" : "Fee at least ($)"} value={draft.feeMin} error={errors.feeMin} onChange={(feeMin) => setDraft({ ...draft, feeMin })} />
        <Field name="feeMax" label={filters.feeMax?.inclusive === false ? "Fee under ($)" : "Fee up to ($)"} value={draft.feeMax} error={errors.feeMax} onChange={(feeMax) => setDraft({ ...draft, feeMax })} />
      </div>
      <button type="submit" className="primary">Apply dates and fees</button>
    </form>
  );
}

function Field({ name, label, value, error, onChange, type = "text", errorId }: {
  name: string; label: string; value: string; error?: string | undefined; onChange: (value: string) => void;
  type?: "text" | "date"; errorId?: string;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id} type={type} inputMode={type === "text" ? "decimal" : undefined} autoComplete="off"
        data-field={name} value={value} onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined} aria-describedby={error ? (errorId ?? `${id}-error`) : undefined}
      />
      {error && !errorId && <p id={`${id}-error`} className="error">{error}</p>}
    </div>
  );
}

function DateField({ name, label, value, error, onChange }: {
  name: string; label: string; value: DateDraft; error?: string | undefined; onChange: (value: DateDraft) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="field">
        <label htmlFor={id}>{label}</label>
        <select id={id} value={value.mode} onChange={(e) => onChange({ ...value, mode: e.target.value as DateDraft["mode"] })}>
          <option value="">Any date</option>
          {PERIOD.map((period) => <option key={period} value={period}>{PERIOD_LABEL[period]}</option>)}
          <option value="range">Custom dates</option>
        </select>
      </div>
      {value.mode === "range" && (
        <div className="field-row">
          <Field type="date" name={name} label={`${label} from`} value={value.from} error={error} errorId={`${id}-error`} onChange={(from) => onChange({ ...value, from })} />
          <Field type="date" name={`${name}To`} label={`${label} to`} value={value.to} error={error} errorId={`${id}-error`} onChange={(to) => onChange({ ...value, to })} />
        </div>
      )}
      {value.mode === "range" && error && <p id={`${id}-error`} className="error">{error}</p>}
    </div>
  );
}
