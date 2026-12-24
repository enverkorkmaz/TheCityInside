# The City Inside

**Your computer is a city. This lets you see it.**

![A rainy night in a miniature Istanbul where every building is a running program](docs/city.jpg)

Every program running on your computer becomes a building in a rainy, miniature Istanbul. The ones you use most grow into towers. The ones you close go dark, but keep their address and wait for you.

## Why

Task managers show a computer as a table of numbers. They are useful, but nobody opens one for pleasure. The City Inside shows the same life as a place: you glance at it and see who is home, who is working hard, and where your hours really go. There is nothing to manage and nothing to win. The city simply grows out of the way you use your computer.

It uses no AI, needs no account and sends nothing anywhere.

## Take a walk

![VS Code as a level 8 tower with its details card](docs/building.jpg)

Click a building to fly to it and see its level, memory, CPU use and the time it has earned.

![The Bosphorus Bridge, ferries and shoreline lights reflected in the water](docs/bridge.jpg)

The pictures use sample data, not a real person's programs.

## Run it

You need Windows, Python 3.12 and Node.js. Admin rights are not needed.

```powershell
npm ci
npm run build
py -3.12 server.py
```

Then open http://127.0.0.1:5317. Or just double-click `Start.cmd`.

Drag to rotate, scroll to zoom, right-drag to move, click a building to visit it, and press Escape to see the whole city. The interface starts in English; Turkish is at the top right.

## How the city works

- **Levels:** a program earns full time while you work in it and 1/20 of the time while it runs in the background. Levels 2 to 8 need 0.5, 2, 6, 15, 35, 70 and 100 hours. Cranes build each new level. Level 8 earns a golden statue. Time counts only while `server.py` runs, and stops after five idle minutes for the program in front.
- **Windows:** more memory means more lit windows. **Smoke:** CPU use. **Rain:** how busy the computer is. **Bridge traffic:** slows down as memory fills up.
- **Two shores:** Europe fills first, then newcomers move to Asia. Ferries run between the piers.
- **Lights:** modelled on night photos of Istanbul: amber floodlight and a cool cone on Galata Tower, a cool white Maiden's Tower, red bridge towers with white zigzag cables, and shore lights reflected in the Bosphorus.

## What it reads

Program names, memory, CPU use, start times, whether a program has a window, and which program is in front. It never reads window titles, files or network traffic. Everything stays on this computer: the server only answers on 127.0.0.1, and building addresses are kept in `.runtime/city.json`. Delete that file to start a new city.

## Good to know

- The city draws in 3D all the time. On an older integrated graphics chip (Intel HD 630) it used about 30% of the GPU while idle, so close the page while you play games.
- Built with [Three.js](https://threejs.org) and Vite. The server uses only Python's standard library.
- To edit the page, keep `server.py` running and use `npm run dev` (port 5318). Tests: `py -3.12 -m unittest`.

An [Ancalimon AI Lab](https://github.com/enverkorkmaz/AncalimonAILab) project, under the [MIT License](LICENSE).

[Türkçe](README.tr.md)
