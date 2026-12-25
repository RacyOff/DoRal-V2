# Celovit vsebinski audit: stara stran DO-RAL proti prenovljeni strani

**Datum pregleda:** 23. 12. 2026  
**Stara stran:** [doral.si](https://doral.si/) in lokalni read-only V1 mirror  
**Nova stran:** trenutni projekt `rebuild DoRal` in zgrajeni `dist`

> **Posodobitev po auditu (23. 12. 2026):** pravna/GDPR vsebina je dodana v SL, EN in HR, vseh 22 manjkajočih povezav do videov in barvnih kart pa je ponovno prikazanih na 18 ustreznih SL/EN produktnih straneh. Spodnje ugotovitve opisujejo stanje ob prvotnem pregledu.
>
> **Posodobitev 25. 12. 2026:** dodan je lokaliziran obrazec za povpraševanje z lastno strežniško obdelavo ter globalni vmesnik za nastavitve zasebnosti. Google Maps se naloži samo po dovoljenju, nastavitev je mogoče kadar koli spremeniti v nogi strani, Google Fonts pa se ne nalaga več z zunanjega strežnika.

## Končna ocena

**Nova stran še ne vsebuje oziroma ne prikazuje čisto vse vsebine stare strani.**

Glavnina migracije je zelo dobra: jedrni podatki produktov, kategorije, reference, kontaktni podatki in brošure so preneseni. Pred objavo pa ostajajo štiri pomembne skupine vrzeli:

1. obe pravni/GDPR strani manjkata v celoti;
2. na produktih manjka 22 aktivnih povezav do videov in barvnih kart;
3. na 14 slovenskih produktnih straneh manjka 18 sekundarnih prikazov galerijskih slik (11 različnih datotek);
4. stari URL-ji nimajo izvedenih preusmeritev, čeprav so nekatere namere zapisane v vsebinskih podatkih.

Dodatno stari obrazec za povpraševanje in cookie/GDPR vmesnik na novi strani nista reproducirana.

## Obseg in metoda

Pregled je zajel vseh **412 evidentiranih V1 URL-jev**:

- 297 produktnih URL-jev,
- 50 kategorij,
- 39 referenčnih URL-jev,
- 13 trgovinskih/arhivskih URL-jev,
- 5 referenčnih taksonomij,
- 2 domači strani,
- 2 kontaktni strani,
- 2 publikacijski strani,
- 2 pravni strani.

Od 412 URL-jev je 113 tehničnih ali nekakovostnih različic: podvojene poti `/product/`, paginacija ter test/copy produkti. Po njihovi izločitvi ostane **299 vsebinsko relevantnih V1 URL-jev**.

Primerjava je bila izvedena route-by-route in field-by-field nad V1 HTML ter V2 vsebinskimi zapisi. Ročno so bile pregledane vse skupine izjem ter reprezentativne strani vsakega tipa. Pri produktih so bili posebej primerjani naslov, povzetek, opis, lastnosti, dodatni razdelki, slike in vsi aktivni viri. Pri referencah so bili primerjani opisi, zunanje povezave in galerije. Vsi navedeni lokalni dokumenti in slike so bili dodatno preverjeni na disku.

## Rezultat po vrsti vsebine

| Vrsta                        |      Rezultat | Ugotovitev                                                                                                                             |
| ---------------------------- | ------------: | -------------------------------------------------------------------------------------------------------------------------------------- |
| Domača stran SL/EN           |         Delno | Vsi glavni poslovni sklopi so prisotni; številke in partner Nordtreat/Treet so uredniško posodobljeni.                                 |
| Kontakt SL/EN                | Da, z dodatki | Vsi stari vidni kontakti in pravni podatki so prisotni; dodani so novi podatki, ki jih je treba poslovno potrditi.                     |
| Kategorije                   |         50/50 | Vsi stari kategorijski URL-ji imajo vsebinski zapis. 47 naslovov/opisov je identičnih; 3 naslovi so smiselno jezikovno poenoteni.      |
| Produkti – jedrni tekst      |       196/196 | Naslov, povzetek, opis, lastnosti in dodatni razdelki veljavnih SL/EN produktov se ujemajo.                                            |
| Produkti – PDF dokumenti     |       302/302 | Vse veljavne aktivne PDF povezave so prenesene. Štirje dodatni PDF-ji pripadajo izločenima test/copy produktoma.                       |
| Produkti – video/barvni viri |            Ne | Manjka 22 aktivnih ne-PDF virov na 18 lokaliziranih straneh.                                                                           |
| Produkti – galerije          |         Delno | 14 SL strani ima v V1 dodatne slike; V2 prikazuje le glavno sliko. Manjka 18 prikazov oziroma 11 različnih sekundarnih datotek.        |
| Reference                    |         36/36 | 18 projektov v SL in EN je prisotnih; opisi in zunanje povezave se ujemajo. Ena podvojena enaka fotografija je pravilno deduplicirana. |
| Brošure in letaki            |         58/58 | Vseh 58 starih gradiv je prisotnih in vse ciljne PDF datoteke obstajajo.                                                               |
| Pravna/GDPR vsebina          |           0/2 | `/splosni-pogoji/` in `/en/general-terms-and-conditions/` manjkata.                                                                    |
| Povpraševalni obrazec        |            Ne | V1 popup z imenom, e-pošto in sporočilom je zamenjan s CTA do kontaktnih podatkov; obrazca ni.                                         |
| Cookie/GDPR vmesnik          |            Ne | Pasica, nastavitve piškotkov in povezava do politike v nogi manjkajo.                                                                  |

## Kritične in visoke vrzeli

### 1. Pravna stran manjka v celoti

Stara [slovenska pravna stran](https://doral.si/splosni-pogoji/) dejansko vsebuje obsežno politiko varstva osebnih podatkov, GDPR razlage, vrste podatkov, pravne podlage, hrambo, piškotke, Google Fonts in pravice posameznika. Enakovredna angleška stran je na `/en/general-terms-and-conditions/`.

Na novi strani:

- ni nobene od obeh poti,
- ni pravnega dokumenta v vsebinskih zbirkah,
- v nogi ni povezave do politike,
- ni cookie consent/nastavitvenega vmesnika.

**Pomembno:** starega besedila se ne sme samo nekritično kopirati. V njem se pojavi `IZOL IT-MP d.o.o.` kot upravljavec, nato DO-RAL, navedeni pa so tudi starejši postopki in pravne reference. Pred objavo je potreben pravni pregled in aktualizacija.

### 2. Manjkajoči aktivni viri na produktih

V1 ima na 18 lokaliziranih produktnih straneh skupaj **22 aktivnih povezav**, ki v V2 niso prikazane. Gre za devet produktov v SL in EN:

- `Lignovit Lasur` – barvna karta,
- `Lignovit Platin` – barvna karta,
- `Lignovit Plus` – barvna karta,
- `Pullex 3 v 1 / 3 in 1` – YouTube video,
- `Pullex Bodenöl` – YouTube video,
- `Pullex Holzöl` – zunanji video/produktni prikaz in barvna karta,
- `Pullex Plus Lasur` – YouTube video,
- `Pullex Silverwood` – YouTube video in barvna karta,
- `Pullex Teaköl` – zunanji video/produktni prikaz.

Primer: stari [Pullex Silverwood](https://doral.si/izdelek/pullex-silverwood/) poleg dveh PDF-jev prikazuje še video in barvno karto; nova produktna evidenca vsebuje samo PDF-ja.

### 3. Sekundarne produktne slike niso povezane v galerijo

Na naslednjih 14 slovenskih produktih V1 prikazuje več slik, V2 pa samo glavno sliko:

- `/izdelek/lignovit-color-stq-1/`
- `/izdelek/lignovit-interior-uv-100/`
- `/izdelek/lignovit-lasur/`
- `/izdelek/lignovit-platin/`
- `/izdelek/lignovit-plus/`
- `/izdelek/lignovit-spritzfertig-ng/`
- `/izdelek/lignovit-terra/`
- `/izdelek/pullex-3-v-1-lasure/`
- `/izdelek/pullex-bodenol/`
- `/izdelek/pullex-holzol/`
- `/izdelek/pullex-plus-lasur/`
- `/izdelek/pullex-silverwood/`
- `/izdelek/pullex-teakol/`
- `/izdelek/sistem-lignovit-protect/`

Skupaj manjka 18 sekundarnih prikazov, ki predstavljajo 11 različnih datotek. Več datotek je še vedno fizično prisotnih v `public/wp-content`, vendar niso priključene na V2 produktne zapise oziroma galerijo.

> **Posodobitev 25. 12. 2026:** ugotovitev je odpravljena. Vseh 11 izvornih
> datotek je prenesenih v skupno optimizirano medijsko mapo in povezanih kot 18
> sekundarnih prikazov na 14 produktih. Povezave so dodane v SL, EN in HR
> vsebinske zapise, produktna predloga pa zdaj prikaže dostopno galerijo s
> sličicami.

### 4. Stari URL-ji niso preusmerjeni

> **Posodobitev 25. 12. 2026:** ugotovitev je odpravljena. V2 zdaj ob vsakem
> buildu dinamično izdela 124 trajnih preusmeritev iz vsebinskih zapisov in
> centralnih sistemskih pravil. Preostali dve od prvotnih 126 manjkajočih poti
> sta pravni strani, ki sta bili dodani kot kanonični strani. Avtomatski test
> potrjuje, da ima vseh 412 evidentiranih V1 URL-jev kanonično stran ali trajno
> preusmeritev brez verig.

V trenutnem `dist` neposredno obstaja **286 od 412 starih poti**. Od 126 manjkajočih je 113 podvojenih/testnih/paginacijskih poti, pri 13 pa gre za vsebinsko relevantne stare poti.

Vsebina pri 11 od teh 13 obstaja drugje, vendar 301/308 preusmeritve niso izvedene:

- popravljeni tipkarski poti:
  - `/izdelek/aouawood-fineline/`
  - `/izdelek/aqauawood-primo/`
  - `/en/product/aouawood-fineline/`
  - `/en/product/aqauawood-primo/`
- arhiv `/portfolio/`, ki ga nadomešča `/reference/`,
- `/shop/` in `/en/shop/`, ki ju nadomešča nov katalog,
- štiri taksonomije `/industrium_portfolio_category/.../`.

Preostali dve vsebinsko relevantni poti sta manjkajoči pravni strani. Poleg tega manjka vseh 99 podvojenih `/product/.../` poti. V JSON podatkih so za mnoge zapisane kot `redirect`, vendar aplikacija teh zapisov trenutno ne uporablja za dejanske HTTP preusmeritve.

## Vsebina, ki je potrjeno dobro prenesena

### Produkti

Za 196 veljavnih starih produktnih strani (98 SL + 98 EN) je primerjava pokazala popolno ujemanje naslednjih polj:

- naslov,
- kratki povzetek,
- glavni opis,
- lastnosti in vrednosti,
- dodatni vsebinski razdelki.

Vseh 302 veljavnih produktnih PDF povezav je prenesenih, vse ciljne datoteke pa obstajajo. Izločena sta samo očitna testna produkta `intersmooth-7640-hs-spc-test` in `intersmooth-7640-hs-spc-copy`.

### Kategorije

Vseh 25 kategorij v SL in 25 v EN je prisotnih. Opisi se ujemajo. Trije naslovi so bili uredniško izboljšani, ne izgubljeni:

- `PU - akrilni premazi` → `Poliuretanski akrilni premazi`,
- `Solvent materials Pullex` → `Solvent materials – Pullex`,
- `Water materials Lignovit` → `Water-based materials – Lignovit`.

Nova stran dodatno vsebuje štiri nove kategorije, povezane s protipožarno zaščito in letalstvom.

### Reference

Vseh 18 starih projektov je prisotnih v SL in EN, nova stran pa dodaja tudi HR različice. Pri 34 straneh iz HTML mirrora se opisi in zunanji cilji povezav ujemajo. Rakičan je bil pravilno nadomeščen z novo, aktualno vsebino iz dodatnega V1 vira.

Pri angleški referenci Vila Privillage - Stare je V1 vseboval isto fotografijo dvakrat iz dveh map (`2025/08` in `2025/12`). Nova stran jo hrani samo enkrat; to je pravilna deduplikacija in ne vsebinska izguba.

### Brošure in letaki

Stara [stran z brošurami in letaki](https://doral.si/brosure-in-letaki/) vsebuje 58 različnih gradiv. Vseh 58 je migriranih, njihove PDF datoteke obstajajo, nova stran pa jih dodatno razdeli po materialu in tipu gradiva.

### Kontakt

Na novi strani so prisotni vsi vidni podatki s stare [kontaktne strani](https://doral.si/kontakt/):

- glavni telefon, e-pošta in lokacija,
- Dominik Zupan,
- Herman Kopač,
- Nina Kovač,
- Špela Ferlan,
- Luka Kurnik,
- Klemen Štremfelj,
- Robert Valant in Blaž Kusetić,
- sedež, poslovna enota, davčna in matična številka.

Nova stran dodatno vsebuje Viktorja Gerduna. Klemen Štremfelj ima dodano telefonsko številko `040 812 412`, skladišče pa `040 343 601`; teh dveh telefonskih povezav stara stran pri teh kontaktih ni prikazovala. Pred objavo naj ju potrdi DO-RAL.

## Domača stran: vsebinske spremembe, ki niso izguba

V2 ohranja ključne sklope stare strani: partnerje, zaščito lesa, pohištvene premaze, kovinske programe, predstavitev podjetja, reference, izvedbo na ključ in kontakt/povpraševanje.

Uredniške spremembe:

- `več kot 20 let` je posodobljeno na `več kot 23 let`,
- `650 projektov` je posodobljeno na `1.000+ projektov`,
- `Nordtreat` je preimenovan v `Treet`,
- dodana sta letalski program in AkzoNobel Aerospace Coatings,
- video je zamenjan z aktualnim videom 2026.

Te spremembe so smiselne, vendar naj naročnik potrdi številko 1.000+ in spremembo imena Nordtreat/Treet.

## Hrvaščina

Stara javna struktura je bila primarno SL/EN, zato HR ni neposreden dokaz izgube stare vsebine. Vseeno je nova HR različica nepopolna:

- kategorije: 29/29,
- reference: 18/18,
- produkti: **76/104**,
- manjkajoči produkti: **28**.

Če je HR jezik predviden za objavo, je to ločen vsebinski blocker.

## Objava in indeksiranje

To ni neposredna vsebinska izguba, vendar je pomemben blocker za produkcijo:

- `public/robots.txt` vsebuje `Disallow: /`,
- vsi produkti, kategorije, publikacije in splošne strani so še v stanju `review` in imajo `noindex: true`,
- samo reference so označene kot objavljene, vendar jih globalni robots blok vseeno zapre.

## Predlagani vrstni red popravkov

1. Pravno pregledati in dodati politiko zasebnosti/GDPR v SL in EN ter povezavo v nogi.
2. Dodati cookie consent/nastavitve, skladne z dejansko analitiko in piškotki nove strani.
3. Na devet produktov v obeh jezikih vrniti 22 povezav do videov/barvnih kart.
4. Na 14 slovenskih produktih priključiti sekundarne galerijske slike in jih smiselno prenesti tudi v EN/HR.
5. Odločiti, ali bo spletni obrazec ponovno uveden ali bo povpraševanje namenoma samo prek telefona/e-pošte.
6. Izvesti 301/308 preusmeritve za stare `/product/`, typo, shop, portfolio in taksonomske poti.
7. Poslovno potrditi nove kontaktne telefone, 1.000+ projektov in Nordtreat → Treet.
8. Dokončati 28 manjkajočih HR produktov, če gre HR v produkcijo.
9. Po končnem QA odstraniti globalni robots blok in `noindex` z odobrenih vsebin.

## Sklep

Migracija jedrnega kataloga je kakovostna in bistveni poslovni podatki niso množično izgubljeni. Nova stran pa trenutno še ni vsebinsko in produkcijsko zaključena: **pravna vsebina manjka, del produktnih vizualnih/videovirov ni prikazan, obrazec in cookie UI nista prenesena, stare poti pa niso preusmerjene.**
