type Props = { page: number; pageCount: number; onPage: (page: number) => void };

export function Pagination({ page, pageCount, onPage }: Props) {
  const numbers = Array.from({ length: pageCount }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === pageCount || Math.abs(n - page) <= 1);

  // aria-disabled instead of disabled: a disabled button would drop the focus it holds.
  const step = (label: string, target: number) => {
    const off = target < 1 || target > pageCount;
    return (
      <button type="button" aria-disabled={off || undefined} onClick={() => { if (!off) onPage(target); }}>{label}</button>
    );
  };

  return (
    <nav className="pagination" aria-label="Permit table pages">
      <ul>
        <li>{step("Previous", page - 1)}</li>
        {numbers.map((n, i) => (
          <li key={n}>
            {i > 0 && n - numbers[i - 1]! > 1 && <span className="gap" aria-hidden="true">…</span>}
            <button type="button" aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={() => { if (n !== page) onPage(n); }}>
              {n}
            </button>
          </li>
        ))}
        <li>{step("Next", page + 1)}</li>
      </ul>
    </nav>
  );
}
