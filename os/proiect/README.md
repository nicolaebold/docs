# Proiect SO — GitHub Pages + Google Apps Script + Google Sheets

Aplicație pentru Informatică, **anul II** și **anul III** (separat), an universitar 2026–2027.
Nu sunt necesare PHP, Node.js sau o bază de date proprie.

## Conținut

- `index.html`, `style.css`, `site.js`, `config.js` — site-ul informativ pe GitHub Pages.
- `templates/` — șabloane academice DOCX pe ani și modelul completat Ubuntu 24.04 LTS.
- `apps_script/Code.gs` — verificare studenți, rezervări, limită de 3 și blocare concurentă.
- `apps_script/Inscriere.html` — formular de rezervare găzduit de Google Apps Script.
- `import_studenti/` — antete CSV pentru import și configurare.

## A. Creează Google Sheet privat

1. Creează o foaie Google **privată**, nepartajată public.
2. Creează **exact** patru file (tab-uri) cu numele:
   - `Studenti_II`
   - `Studenti_III`
   - `Rezervari`
   - `Prezentari`
3. Pe primul rând al fiecărei file inserează aceste antete **în ordinea de mai jos**:

   `Studenti_II` și `Studenti_III`:
   `Nume | Prenume | Grupa | Activ`

   `Rezervari`:
   `ID student | An | Nume | Prenume | Grupa | Sistem de operare | Versiune | Editie / Flavor | Tip | Data prezentarii | Ultima modificare | Status | Cheie tema`

   `Prezentari`:
   `An | Data (AAAA-LL-ZZ) | Locuri maxime | Activ`

4. Poți importa fișierele CSV din `import_studenti/` în filele corespunzătoare (**Fișier → Importă**). Nu este nevoie de rânduri de exemplu.
5. Completează separat studenții pentru anul II și anul III. În coloana `Activ`, scrie `DA` pentru fiecare student activ.
6. Pentru data prezentărilor, completează fila `Prezentari`. Exemplu orientativ, **nu o dată reală stabilită**: `II | 2026-12-16 | 30 | DA`. Dacă fila rămâne doar cu antetul, formularul va afișa „Se anunță ulterior”, iar rezervările sunt totuși permise.
7. Pentru evitarea ambiguităților, nume + prenume + grupă trebuie să identifice unic un student în cadrul aceluiași an.

IMPORTANT: Păstrează foaia și lista nominală private. Nu le importa în repository-ul GitHub. Datele private sunt folosite exclusiv de Apps Script.

## B. Configurează Google Apps Script

1. În Google Sheet deschide `Extensii → Apps Script`.
2. Înlocuiește conținutul `Code.gs` cu cel din `apps_script/Code.gs`.
3. Creează fișierul HTML **Inscriere** (Apps Script: `+` → `HTML`) și lipește conținutul din `apps_script/Inscriere.html`.
4. Salvează proiectul.
5. `Deploy → New deployment → Web app`.
6. Selectează **Execute as: Me** (rulare cu drepturile proprietarului foii).
7. La **Who has access** selectează `Anyone` dacă permite politica Google Workspace și studenții trebuie să îl deschidă fără autentificare Google. Alternativ folosește accesul limitat permis de organizație, dacă este adecvat publicului cursului.
8. Autorizează permisiunile solicitate pentru accesul la foaia Google, apoi copiază URL-ul de forma `https://script.google.com/macros/s/.../exec`.

**Atenție:** publicarea ca „Execute as: Me” oferă funcțiilor publice din script dreptul de a scrie în foaia de calcul. Codul inclus expune numai consultarea situației agregate și trimiterea rezervării, nu lista completă a studenților. Nu adăuga funcții administrative publice fără controlul accesului.

## C. Configurează GitHub Pages

1. Creează un repository GitHub (de exemplu `proiect-so`).
2. Încarcă **conținutul directorului** `proiect_so_github_pages/` în rădăcina repository-ului (fără datele private ale studenților).
3. Deschide `config.js` și inserează la `inscriereUrl` adresa `/exec` copiată din Apps Script.
4. Opțional, configurează `moodlePredareUrl` cu URL-ul activității Moodle de predare.
5. În GitHub, `Settings → Pages → Build and deployment → Deploy from a branch`, selectează ramura `main` și folderul `/ (root)`.
6. După publicare, pe pagina proiectului butonul **Deschide formularul de înscriere** va duce la Google Apps Script.
7. În Moodle adaugă o resursă `Legătură` către pagina GitHub Pages. Predarea și evaluarea rămân în Moodle.

## D. Teste de făcut înainte de publicare către studenți

- Testează cu un student fictiv introdus temporar în `Studenti_II`.
- Verifică dacă o persoană absentă din listă este refuzată.
- Verifică dacă același student nu poate face două rezervări.
- Înregistrează 3 studenți de test pentru aceeași temă; al patrulea trebuie refuzat.
- Verifică înscrierea la aceeași temă **separat** pentru anii II și III.
- Verifică funcționarea datelor de prezentare cu locuri limitate.
- Șterge rândurile de test din `Rezervari` și studenții fictivi înainte de lansarea oficială.

## E. Administrarea rezervărilor

Profesorul lucrează direct în fila privată `Rezervari`.
- Pentru anulare, schimbă `Status` din `ACTIVA` în `ANULATA` (nu șterge istoricul decât conform regulilor instituționale).
- Pentru schimbarea temei, recomandat: anulează înregistrarea anterioară și solicită studentului să rezerve din nou. Nu edita manual doar numele versiunii, deoarece cheia internă din ultima coloană trebuie să rămână coerentă.
- Pentru export: `Fișier → Descarcă → Valori separate prin virgulă (.csv)`.
- `Ultima modificare` este momentul creării rezervării; anulările manuale nu actualizează automat acest câmp. Dacă este necesar un jurnal complet, acesta ar necesita o funcție suplimentară.

## Securitate și limite

- Verificarea numelui/prenumelui/grupei confirmă apartenența **declarată** la lista cursului, nu identitatea persoanei. Cineva care cunoaște datele colegului poate încerca să îi rezerve tema; modificările sunt rezervate profesorului tocmai pentru a limita acest risc.
- Google Sheet conține date personale: păstrează-l privat, limitează accesul, definește durata de păstrare și informarea studenților potrivit politicii instituției.
- Nu publica lista studenților, identificatorii sau cheia foii pe GitHub Pages.
- GitHub Pages este static; formularul efectiv rulează la Google Apps Script (`google.script.run`), ceea ce evită problemele CORS și expunerea credențialelor.
- Comparația temelor normalizează spații, majuscule și diacritice, dar **nu deduce automat sinonimele** (`Win 11` versus `Windows 11`). Profesorul poate stabili convenții de denumire.
- Aplicația nu garantează identitatea prin contul Moodle. Pentru autentificare reală este necesară integrare instituțională suplimentară.
- Sistemul nu este testat pe un cont real Google Workspace în acest mediu; testarea finală se face după deployment.

## Referințe tehnice oficiale

- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/guides/html/communication
- https://developers.google.com/apps-script/reference/lock/
