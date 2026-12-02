# ⛵ Archimedes’ Botenlab (*Archimedes’ Boat Lab*)

Een speels, kindvriendelijk iPad-/Pazu-stijl webspel (speciaal gemaakt voor kinderen rond 9 jaar) dat de **Wet van Archimedes** tastbaar en eenvoudig uitlegt. Zonder externe dependencies of build-stap!

## ✨ Wat kun je doen?

- **📦 Sleep of tik spulletjes in de boot:** Laad een badeendje (`1 kg`), appelmand (`2 kg`), slapend katje (`3 kg`), pompoen (`4 kg`), schatkist (`6 kg`) of zwaar anker (`8 kg`) in de boot. Tik op een spulletje in de boot om het er weer uit te halen.
- **💧 Live Overloop-Maatbeker (Eureka-vat):** Zie meteen hoeveel **liter water** de boot opzij duwt — en hoe `1 liter zoet water = 1 kg opwaartse duwkracht` werkt!
- **⚖️ Geanimeerde Weegschaal van Archimedes & 1-Liter Blokjesmeter:** Vergelijk live het **⬇️ gewicht omlaag** met de **⬆️ duwkracht van het water omhoog**, en zie wanneer het water aan de rand van de boot komt.
- **⛵ 3 Boten om te ontdekken:**
  - **🛶 Kano** (`1 kg`, max `6 L`)
  - **⛵ Roeiboot** (`2 kg`, max `12 L`)
  - **🚢 Vrachtschip** (`4 kg`, max `20 L`) — ontdek waarom een zwaarder maar groter schip toch veel meer kan dragen!
- **🌊 3 Vloeistoffen:**
  - **💧 Zoet water** (`1 L = 1 kg`)
  - **🧂 Zoute zee** (`1 L = 1,25 kg`) — laat een gezonken boot op magische wijze weer bovenkomen!
  - **🫧 Lichte olie** (`1 L = 0,8 kg`)
- **⭐ 5 Ontdekkingsmissies, NL/EN-schakelaar & procedurele Web Audio:** Vrolijke plons-, borrel- en belgeluidjes zonder externe audiobestanden.

## 🧪 Fysica (eenvoudig uitgelegd)

Een boot blijft drijven zolang ze genoeg water opzij kan duwen zodat het gewicht van het weggeduwde water gelijk is aan het totale gewicht van de boot + lading:

$$F_{\text{opwaarts}} = \rho_{\text{vloeistof}} \times V_{\text{weggeduwd}}$$

Wordt het totale gewicht groter dan $\rho \times V_{\max}$ (het water komt over de rand), dan wint de zwaartekracht en zinkt de boot.

## 🚀 Lokaal spelen

100% statische HTML, CSS, vanilla JS, SVG en Canvas:

```bash
open index.html
```

Of start een lokale webserver:

```bash
python3 -m http.server 8000
```

## 🏫 Op Schoolwijs

Deze app draait als minisite op het Schoolwijs-platform (manifest: [`schoolwijs.json`](schoolwijs.json)).
Ze laadt de SDK via `/_sdk/v1.js`, maar werkt ook zonder: standalone gedraagt het spel zich zoals hierboven.
Binnen de Schoolwijs-speler gebruikt ze deze primitives:

- `Schoolwijs.connect()` en `sw.ready()`: verbinden en het laadscherm van de speler verbergen;
- `sw.evidence.milestone(id)` voor elk van de 5 ontdekkingsmissies (`first_load`, `edge_master`, `oops_rescue`,
  `big_ship`, `salty_magic`), plus `sw.progress(klaar, 5)`;
- `sw.evidence.complete()` zodra alle missies gehaald zijn;
- `storage` (via de `localStorage`-shim) om de taalkeuze NL/EN te onthouden; zonder keuze volgt de app de taal van
  de speler;
- voorkeuren: geluid uit (`sound`) en minder animatie (`reducedMotion`).

Standalone openen: `open index.html`, of start een lokale webserver zoals hierboven.
De fonts (Fredoka en Nunito, SIL OFL) staan in `assets/fonts/`, zodat er geen externe verzoeken nodig zijn.

## 📄 Licentie

Gelicentieerd onder [CC BY-NC 4.0](LICENSE).
