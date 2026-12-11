# Rohlík: aplikace UX výzkumu na celou stránku

## Rozsah

Navazuje na výzkum Lens z 9. 12. 2026 a první úpravu společného detailu výsledovky.
Zachovává finanční dataset, serifové nadpisy, černobílý základ i význam modré,
zelené a červené. Nezavádí sekční sidebar.

| Zjištění výzkumu | Změna |
| --- | --- |
| Rozptýlené informace | Graf tržeb a vybraný geografický mix jsou na desktopu vedle sebe; ocenění a vlastnictví tvoří společný blok. Na užších displejích se bloky skládají pod sebe. |
| Nedoložené geografické členění | Legenda šrafování je před grafem, lze zvolit jen roky s dostupným rozpadem. Zvolený rok zůstává při návratu k celé historii. |
| Nejasný význam dluhu | Položky rozvahy otevírají lokální vysvětlení. Výběr přetrvá změnu roku; Escape a zavření vrací fokus. |
| Různé typy ocenění | Přerušované spojnice, skutečná časová osa, typ bodu a dostupný seznam všech ocenění se zdroji. P/E nelze použít je neutrální, nikoli červená ztráta. |
| Podíly potřebují společnou základnu | Pruhy vlastníků vyjadřují procento celku, nikoli poměr k umělé hranici 45 %. Starší prospekt je výslovně označen. |
| Příležitosti bez kontextu | Obchodní model staví vedle sebe příležitost a limit; konkrétní vodítko „Co sledovat“ se rozbaluje. |
| Rozměrné bloky zpráv | Kompaktní řádky s datem, titulkem, souhrnem a zdroji. Poslední úspěšná AI rešerše zůstane při chybě nebo prázdném novém výsledku. |
| Mobilní Sankey | Výchozí mobilní pohled je srovnání; explicitní volba toku se zachovává. Grafy se nepřepínají podle šířky po uživatelově volbě. |
| Nekonzistentní jednotky | Waterfall a srovnání sdílejí přepočet na 100 € tržeb. Detail jasně drží původní částky. Tok a waterfall mají také textové tabulky. |
| Hierarchie a hustota | Dvousloupcové úvody sekcí, kontext u grafu, kompaktní datové řádky, menší zdrojové poznámky. Nadpisy zůstávají serifové. |

## Ověření

Interakční testy pokrývají filtr let, návrat k výběru, vysvětlení rozvahy,
Escape/fokus, zachování normalizace a finanční položky mezi grafy,
mobilní výchozí pohled a uchování zpráv po chybě.

Automatické kontroly: lint, TypeScript, celá sada Jest a produkční build.
Vizuální ověření zde nebylo dokončeno: systémové Chromium má nefunkční binární
cestu, stažení Playwright Chromium vrací HTTP 403 a vzdálený prohlížeč nemůže
otevřít lokální server. Bez tohoto ověření netvrdíme, že proběhl reflow test,
200% zoom ani měření kontrastu výsledného renderu.

Před sloučením vizuálně zkontrolovat 1440 × 900, 1280 × 800, 390 × 844 a 320 CSS px;
zejména oceňovací graf, detail zemí a rozbalené popisy. Uživatelský test z výzkumu
zůstává samostatný krok; automatické testy nedokládají snazší porozumění na lidech.
