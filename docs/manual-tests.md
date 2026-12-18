# Manual tests

Checks that a person has to do. Automated checks run on every push, see `.github/workflows/ci.yml`.

## December 18, 2026

Tester: Hector Jimenez. Version: commit `2793c26`. Page: the repaired screen (`/`).

| Check | Setup | Result |
|---|---|---|
| Screen reader | VoiceOver, Safari 27.3, macOS 27.3 (system language German, English voice) | No problems found |
| High contrast | Chrome 159, `forced-colors: active` emulated in DevTools | No problems found |
| Reduced motion | Chrome 159, `prefers-reduced-motion: reduce` emulated in DevTools | No problems found. The site has no animations |
| 200% size | Chrome 159, page zoom | No problems found |

Screen reader walkthrough: jump to the table, read one permit cell by cell, move down the Fee column,
sort by fee, tick a district, remove a filter chip, go to the next page.

After this test, the current page in the top navigation got a clearer frame in high contrast mode.

## Still open

- NVDA with Chrome on Windows
- High contrast on real Windows
