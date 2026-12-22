# Femme Pet

Asztali pet Linuxra, macOS-re és Windowsra a *Drunken Goddess Reflux* Femme Soule karaktere alapján.

> **Rajongói munka, nem hivatalos termék.** Nem áll kapcsolatban az Alliance Arts Inc.-kel vagy a WHO YOU-val.
> A rajz, a mozgás és a hangok ehhez a projekthez készültek, a játékból semmilyen fájl nincs benne.
> A kiadó szabályai: https://alliance-arts.co.jp/en/news-detail/2794

## Mit tud?

| Művelet | Mi történik |
| --- | --- |
| Húzás | Felkapod, lóg és kalimpál. Ha lendületből engeded el, repül és pattan. |
| Kattintás a fejére, vagy az egér ide-oda húzása rajta | Simogatás |
| Kattintás a testére | Megbököd |
| Jobb gomb | Menü: feles, víz, ülj le, aludj, gyere ide, méret, némítás, kilépés |

Magától sétál, leül, a kurzort figyeli és beszól. Minden felestől részegebb, a sok feles vége reflux.
Ha pár percig nem foglalkozol vele, féltékeny lesz, később elalszik.

## Indítás forráskódból

Node.js 22 vagy újabb kell hozzá.

```sh
npm install
npm start
```

`npm test` futtatja a teszteket, `npm run dist` pedig az aktuális rendszerre készít csomagot a `dist/` mappába.
Mindhárom rendszer csomagját a GitHub Actions **Build** folyamata készíti el.

## Első indítás

A csomagok nincsenek fizetős tanúsítvánnyal aláírva, ezért a rendszer figyelmeztethet:

- **macOS:** az első, letiltott indítás után Rendszerbeállítások → Adatvédelem és biztonság → *Megnyitás mindenképp*.
- **Windows:** a SmartScreen ablakban *További információ* → *Futtatás mindenképpen*.
- **Linux:** `chmod +x FemmePet-*.AppImage`, majd indítsd el. Waylanden XWayland kell hozzá.

## Hol mi van?

- `src/main.js`: ablak, menü, tálcaikon, beállítások
- `src/renderer/brain.js`: viselkedés és fizika
- `src/renderer/character.js`, `pose.js`: rajz és pózok
- `src/renderer/lines.js`: a beszólások, itt lehet újakat hozzáadni
