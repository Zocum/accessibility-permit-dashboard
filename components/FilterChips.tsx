import { useRef, type RefObject } from "react";
import type { Chip } from "../lib/labels.ts";

type Props = {
  chips: Chip[];
  onRemove: (chip: Chip) => void;
  onClear: () => void;
  fallbackFocus: RefObject<HTMLElement | null>;
};

export function FilterChips({ chips, onRemove, onClear, fallbackFocus }: Props) {
  const list = useRef<HTMLUListElement>(null);
  if (chips.length === 0) return null;

  function remove(index: number) {
    // Move focus before the chip disappears: next chip, else previous, else the fallback.
    const buttons = list.current?.querySelectorAll("button");
    (buttons?.[index + 1] ?? buttons?.[index - 1] ?? fallbackFocus.current)?.focus();
    onRemove(chips[index]!);
  }

  return (
    <div className="chips">
      {/* Safari drops list semantics from a list without bullets unless the role is explicit. */}
      <ul ref={list} role="list" aria-label="Active filters">
        {chips.map((chip, index) => (
          <li key={chip.key}>
            <span>{chip.label}</span>
            <button type="button" aria-label={`Remove filter: ${chip.label}`} onClick={() => remove(index)}>
              <svg aria-hidden="true" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      {chips.length >= 2 && (
        <button type="button" className="clear" onClick={() => { fallbackFocus.current?.focus(); onClear(); }}>Clear all</button>
      )}
    </div>
  );
}
