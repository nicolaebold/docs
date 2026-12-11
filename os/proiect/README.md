# Proiect SO — pagină HTML/PHP + verificare din listă + JSON

## Ce face
- Afișează cuprinsul final, cerințele A1–A4 și grila de evaluare.
- Studentul introduce numele, prenumele și grupa; serverul verifică exact (ignorând majusculele și spațiile repetate) o listă importată de profesor.
- O singură rezervare per înregistrare de student; maximum **3** pentru aceeași combinație `sistem + versiune + ediție` (normalizare doar a majusculelor și spațiilor). Tipul nu intră în limita de 3.
- Datele sunt persistate în JSON; lista publică arată numai ocuparea temelor.
- Profesorul poate importa lista, consulta rezervările, anula o rezervare și exporta CSV.

## Instalare pe găzduire cu PHP 8.1+
1. Încărcați întregul director într-un spațiu cu HTTPS și PHP, inclusiv fișierele ascunse `.htaccess`.
2. Redenumiți `config.example.php` în `config.php`; schimbați parola profesorului și personalizați `presentation_dates`. Nu păstrați parola din exemplu.
3. Asigurați permisiune de scriere PHP asupra folderului `data/` și fișierelor JSON.
4. **Protejați `data/`**: pe Apache, `.htaccess` inclus interzice accesul; testați din browser că `https://domeniu/.../data/students.json` și `.../data/reservations.json` returnează 403. Pe Nginx `.htaccess` nu se aplică: mutați `data/` în afara rădăcinii publice și modificați calea din `lib.php` ori configurați blocarea la nivel de server. Nu lansați aplicația dacă fișierele JSON pot fi citite public.
5. Deschideți `admin.php`, conectați-vă, importați CSV UTF-8 cu antetul exact `nume,prenume,grupa`. Atenție la separatorul virgulă. Exportul Moodle poate necesita conversie.
6. Deschideți `index.php` și testați o rezervare, apoi o a doua cu același student, iar cu patru studenți verificați limita de 3. Din `admin.php` se poate anula rezervarea de test.
7. Publicați în cursul Moodle o resursă `Legătură` către `index.php`. Pentru predare și notare folosiți separat `Sarcină de lucru` și rubrica Moodle.

## Reguli și limitări
- **Nu există autentificare a studentului:** introducerea unui nume valid din listă nu dovedește cine a completat formularul. Cineva poate rezerva în numele altui student. Verificați rezervările în raport cu predările Moodle și interveniți la sesizări.
- Numele introduse în formular nu sunt afișate public, dar lista studenților și rezervările de pe server reprezintă **date cu caracter personal**. Consultați regulile instituției, asigurați HTTPS, acces restricționat, backup și termen de păstrare; nu publicați `data/`.
- Pentru nume identice în aceeași grupă, lista nu poate distinge studenții; este nevoie de un discriminator suplimentar, de exemplu un cod intern individual (sau de intervenția profesorului).
- Admin se protejează prin parolă și sesiune. Nu există limitarea încercărilor repetate de conectare; pentru producție configurați protecție la nivel de server / WAF. Un cod de autentificare mai robust și administrare instituțională sunt recomandate pentru utilizare la scară mare.
- Nu colectați date personale în sistemul de evaluare extern. Notele și fișierele proiectelor rămân în Moodle.
- Nu există înscriere implicită a studenților doar pentru că sunt în listă. Profesorul poate reimporta lista numai înainte de începerea rezervărilor.
- Data prezentării este selectată din lista administrată în `config.php`; momentan nu are limită de locuri pe dată.

## Fișiere
- `index.php` — pagina studenților, cerințe, formular, locuri
- `api.php` — validare, verificare simultană cu `flock()` și rezervare
- `admin.php` — profesor: import CSV, vizualizare, anulare, export
- `config.example.php` — șablon configurare; redenumiți
- `data/students.json` — lista studenților (privată)
- `data/reservations.json` — rezervări (private)
- `studenti_exemplu.csv` — format exemplificativ, conține nume fictive; înlocuiți-l

## Document Word completabil și generare personalizată
- `templates/Sablon_completabil_proiect_SO.docx` conține coperta, structura finală a capitolelor, câmp de cuprins automat și instrucțiuni scurte de completare.
- `templates/Model_orientativ_proiect_SO.docx` exemplifică forma redactării, cu date **fictive** și exemple didactice, nu reprezintă un proiect gata de predat.
- Pagina principală include butonul **„Generează documentul cu datele mele”**. Acesta preia valorile tastate în formular și generează un document personalizat fără a face rezervarea.
- Pentru export DOCX direct, serverul trebuie să aibă extensia PHP `ZipArchive` activă (`php-zip`). În absența ei, `generate.php` trimite un fișier HTML deschizibil și editabil în Word, apoi salvabil ca DOCX. Șablonul DOCX necompletat poate fi descărcat oricând.
- În Word, după completarea conținutului, utilizați **Referințe → Actualizare tabel → Actualizare întregul tabel** pentru cuprins. Exportați versiunea finală în PDF.
- **Atenție:** generarea folosește datele introduse în browser, nu certifică identitatea și nu dovedește rezervarea temei. Rezervarea se face separat prin formularul de înscriere.


### Șablon academic actualizat
Fișierul `templates/Sablon_completabil_proiect_SO.docx` conține copertă, fișa de identificare (pagina 2), cuprins automat (pagina 3) și structura completabilă, formatată Times New Roman. Generarea personalizată din `generate.php` înlocuiește câmpurile {{NUME}}, {{PRENUME}}, {{GRUPA}}, {{SISTEM}}, {{VERSIUNE}}, {{EDITIE}}, {{TIP}}, {{DATA}} în document (acolo unde apar). În Microsoft Word se actualizează cuprinsul prin clic dreapta → Actualizare câmp → Actualizare întregul tabel. Datele instituției și cadrului didactic se completează manual în șablon.

## Actualizare șablon academic
Coperta DOCX include denumirea verificată a UNST POLITEHNICA București, Centrului Universitar Pitești, FȘEFI și Departamentului Matematică-Informatică, plus un spațiu rezervat imaginii. Textul este Times New Roman; subtitlurile sunt Arial. Înlocuiți imaginea-placeholder cu sigla sau o imagine proprie în Word.


## Anii de studiu

Șabloanele și modelele pentru anul II și anul III sunt separate. Studentul selectează anul de studiu în formular înainte de generarea DOCX. Anul universitar 2026–2027 rămâne distinct.
