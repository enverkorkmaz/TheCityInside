# The City Inside

A miniature, rainy Istanbul where every building is a program running on your computer. An Ancalimon AI Lab project.

**Status:** live data works. Buildings appear for real programs, keep their address, and go dark when the program closes. Growth from long-term use comes next.

```powershell
npm ci
npm run build
py -3.12 server.py
```

Or double-click `Start.cmd`. It needs Windows, Python 3.12 and Node.js, and no admin rights.

Open http://127.0.0.1:5317. Drag to rotate, scroll to zoom, right-drag to move, click a building to visit it. The interface is in English by default, with Turkish available from the top right.

## What it reads

Program names, memory, CPU use, start times, and whether a program has a window. It never reads window titles, files or network traffic. Everything stays on this computer: the server only answers on 127.0.0.1, and building addresses are kept in `.runtime/city.json`. Delete that file to start a new city.

To edit the page, keep `server.py` running and use `npm run dev` (port 5318). Tests: `py -3.12 -m unittest`.

[Türkçe](README.tr.md)
