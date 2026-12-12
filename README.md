# Amer Karim — Scatter and Correlation

The correlation part of the statistics chapter as a working page: the two means, the covariance, the correlation
coefficient with its direction and strength named in words, the least-squares line through the points and the
value that line predicts.

Live page: <https://amerkarimhamdy.github.io/Amer-Karim-Scatter-Correlation/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The correlation coefficient** r from the deviations, clamped to ±1 so rounding cannot push it outside, with r²
  beside it and the direction (positive, negative or none) and the strength (very strong, strong, medium, weak)
  named in words.
- **The means and the covariance** the coefficient is built from, so the answer can be checked by hand.
- **The least-squares line** through the points, with its slope, its intercept, the equation, and the fact that it
  passes through the point of the two means.
- **A prediction** at any x from that line, which is the step a question usually ends on.
- Refusals: fewer than two points, a malformed line of input, a point whose coordinates are not numbers, all x the
  same (no line can be fitted), all y the same (no correlation exists), and a prediction x that is not a number.

## Worked cases

- The points (1,2), (2,3), (3,5), (4,4), (5,6) give r = 0.9 exactly and r² = 0.81, a strong positive relation.
- A perfect straight line gives r = 1, and the same line reversed gives r = −1.
- (1,2), (2,4), (3,5) give the line y = 1.5x + 0.667, which predicts 10 at x = 6 on the straight line case and 9.5
  on this one.

## What it does not do

No rank correlation, no test of significance, no multiple regression, and no chart drawn: the page is the numbers
behind a scatter graph, not the graph itself.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the reading of points from
typed text, two means, two covariances of opposite sign, a perfect rising line at r = 1 with its means, a perfect
falling one at −1, a real cloud at exactly 0.9 with its r² and its strength label, the least-squares line for two
data sets with the prediction, the two degenerate cases where every x or every y is the same, every refusal, and
that the file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, two sections, Arabic labels, numbers isolated left to right.
- `test/scatter.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.