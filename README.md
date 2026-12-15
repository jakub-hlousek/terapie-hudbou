# Terapie hudbou – interaktivní aktivita

Webová appka pro třídní aktivitu ze Stress managementu (ČZU). Účastníci se připojí mobilem přes QR kód (bez registrace, anonymně nebo s přezdívkou) a u každé skladby zapíšou:

1. jak se cítí na začátku (stres a energie 1–10 + slova),
2. jaký pocit v nich vyvolává obal a název skladby ještě před poslechem,
3. jak se cítí po poslechu.

Stres, energie a dojem z obalu se zadávají smajlíky na škále 1–5. Moderátor má vycentrovanou obrazovku pro projektor s QR kódem a ovládací lištou dole (šipky/mezerník na klávesnici fungují, lišta se po chvíli ztlumí). Živě: počítadlo odpovědí, průměry, histogram, word cloud a létající bubliny odpovědí. Na konci tři obrazovky výsledků: % uklidněné třídy + průběh, vítězné skladby (nejvíc uklidnila / nabila), očekávání vs. realita. Každý účastník uvidí na mobilu svůj osobní výsledek. Data jdou stáhnout jako CSV (otevře se rovnou v Excelu).

- `index.html` – stránka pro účastníky (mobil)
- `host.html` – obrazovka moderátora (projektor)
- `config.js` – **jediný soubor, který je potřeba upravit**: Firebase config a seznam skladeb
- `covers/` – obrázky obalů

## Nastavení Firebase (asi 5 minut, zdarma)

1. Jděte na https://console.firebase.google.com → **Create a project** (Google Analytics můžete vypnout).
2. V levém menu **Build → Realtime Database → Create Database** → lokace **europe-west1 (Belgium)** → **Start in test mode**.
3. Záložka **Rules**: vložte obsah souboru `database.rules.json` a dejte **Publish** (test mode jinak po 30 dnech vyprší).
4. Ikona ozubeného kola → **Project settings** → dole **Your apps** → ikona **</>** (Web) → libovolný název → **Register app**. Zobrazí se `const firebaseConfig = {...}`.
5. Tento blok zkopírujte do `config.js` (nahraďte ukázkové hodnoty). Musí v něm být i `databaseURL`.

## Výměna skladeb

V `config.js` upravte pole `songs` (název, interpret, obrázek). Obrázek nahrajte do `covers/` (např. `covers/moje.jpg`) nebo použijte https odkaz. Počet skladeb může být libovolný, kroky se přizpůsobí.

## Průběh aktivity

1. Na notebooku u projektoru otevřete `host.html`. Vygeneruje se kód relace a QR.
2. Účastníci naskenují QR. Na obrazovce vidíte počet připojených.
3. Tlačítkem **Další** (nebo šipkou →) procházíte kroky: začátek → obal a název → poslech → po poslechu → … → výsledky.
4. Hudbu pouštějte ze Spotify/YouTube.
5. Na konci stáhněte **CSV**. Tlačítko **Nová relace** založí nový kód (např. pro další skupinu); stará data zůstanou ve Firebase.

Poznámka: appka nemá přihlašování moderátora, kdo zná adresu `host.html` a kód relace, může přepínat kroky. Pro třídu to stačí.

## Novinky
- Závěrečný slajd „Každého uklidňuje něco jiného“ (projektor i mobil)
- Účastník si může vybrat barvu pulzujícího kolečka (uloží se v prohlížeči)
- Rozbor na projektoru ve 3 slajdech: proměna třídy (slova na začátku a na konci), žebříček skladeb s heatmapou jednotlivců a skladbou, která nejvíc rozdělila třídu, typy posluchačů se závěrem
- Tlačítko Zpráva: report.html?s=KOD pro tisk/PDF, PNG grafů, CSV a srovnání s jinou relací (?cmp=KOD)
- Skupiny skladeb pro typy posluchačů nastavíte v config.js (pole group)
