# Stability Prototypes

Open `index.html` in a browser.

Project structure:

- `index.html`: menu
- `viewer.html`: shared viewer
- `css/style.css`: shared styles
- `js/stability.js`: common central-charge and stability calculations
- `js/viewer.js`: shared UI / navigation logic
- `data/*.js`: quiver-specific mathematical data

Current pages:

- A5: complete AR-quiver prototype
- A2 x A2: complete finite AR-quiver prototype
- A2 x A3: interval-module and AR-quiver views
- A2 x A4: interval-module prototype
- A2 x A5: interval-module prototype

To add a new example:
1. Add a new file under `data/`.
2. Add one entry to `registry` in `js/viewer.js`.
3. Add one link to `index.html`.

For A2 x A4 and A2 x A5, the data files can later be replaced by full AR-quiver data without changing the shared viewer.
