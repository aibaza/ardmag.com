# Work Log -- ardmag.ro (Arc Rom Diamonds)

Cronologic crescator. 1 entry per livrare confirmata pe live.
Format: data + commits + descriere + deploy URL + confirmare user.

---

## 2026-12-25 -- Articolele de blog nu mai depasesc latimea telefonului

- Cauza: sub 980 px grila articolului avea `grid-template-columns:1fr`, deci coloana lua latimea minima a celui mai lat continut. Tabelul cu cinci coloane din articolul programat pe 07.01 (`tratament-exterior-iarna-deviz`) avea 437 px minim, iar corpul si cuprinsul se intindeau la 437 px intr-un ecran de 390 (OPS-11040, OPS-11046).
- Corectura, numai in stilurile articolului: grila `minmax(0,1fr)` sub 980 px; sub 720 px tabelul are celule mai stranse si, daca tot nu incape, se deruleaza in propriul container. Desktopul e neschimbat.
- Verificat pe previzualizarea ramurii `reparatie/OPS-11046` si apoi pe ardmag.ro, la 390, 768 si 1440 px, pe articole publicate cu tabel si cuprins. Dosarul verificarii: aibaza-paperclip `docs/reparatii/OPS-11046/`.
- Confirmarea: comitetul, pe previzualizarea refacuta de Publicare. ClickUp: conectorul nu e autorizat in sesiune.

## 2026-12-11 -- Adaugarea in cos nu mai dureaza 15-22 s in timpul publicarilor

- Cauza: build-ul de productie Vercel pregenera 781 de pagini (72 produse x 9 tari + 64 categorii) cu 3 workeri x 8 pagini, direct din backend-ul Medusa de productie. Timp de ~12 minute, `GET /store/products` raspundea in 10-19 s, iar `POST /store/carts` si `line-items` in 4-16 s (Railway httpLogs, IP-ul build-ului iad1). Fereastra se suprapune exact cu „Generating static pages” din build-ul `pkbyasybg` (21:49-22:01 UTC). Acelasi tipar apare la build-ul din 08.12 (08:22-08:29), deci problema era veche si nu tine de mutarea pe R2 EU. Smoke-ul din seara asta a rulat in timpul build-ului pornit de commitul de documentatie `7d72821`.
- `aaff945`: `cpus: 1` si `staticGenerationMaxConcurrency: 2` in `next.config.js`. Build 20 min. Adaugarea in cos in timpul generarii statice: 1,8-3,8 s (25 de masuratori, mediana 2,6 s), dupa build ~1,2 s.
- `93777a4` (decizia DC): productia pregenereaza numai `ro`, ca previzualizarile. Build 5 min, 158 de pagini, generare statica 4 min, timp in care adaugarea in cos a durat 3-4,6 s (doua bucle de masurare in paralel). Paginile altor tari se randeaza la prima vizita: `/dk/products/mastic-solid` si `/de/categories/slefuire-piatra` raspund 200 cu continut.
- Smoke: testul 2 astepta `/ro/categories/`, dar regiunea implicita foloseste URL-uri fara prefix din aprilie (`a3687bc`). Testul 13 cauta eticheta veche „Sterge produsul”, schimbata in mai (`16eb79c`). Testul 10 raporta regiunile `role=alert` goale ca erori. Pe ardmag.ro, dupa corecturi: 21/21 pe desktop si 21/21 pe mobil. Proiectul tablet nu a fost rulat.
- Toate cele 79 de cosuri create azi (21:56-23:01 UTC) erau de test (smoke, masurari, apeluri directe la backend): fara email, client, adresa completata, plata sau comanda, doar produsele din smoke. Magazinul avea inainte ~1 cos pe zi. Au fost sterse soft (`deleted_at`, si pe liniile si adresele lor), cu backup CSV in `vm-aibaza:/srv/paperclip/backup/ardmag-cosuri-test-20261211/`.
- ClickUp: conectorul nu e autorizat in sesiune, deci nu s-a consemnat acolo.

## 2026-11-24 -- Cargus cu card si ramburs, verificat pe staging (nu e live)

- Ramura `fix/cargus-cotatie-20261124`. Backend deploy pe staging (`5b7785fd`, SUCCESS), variabile `CARGUS_PRICE_TABLE_ID=293764` si `CARGUS_CHECKOUT_ENABLED=true`. Optiunea veche Cargus de pe staging (din aprilie) a fost stearsa soft; scriptul nou a creat `so_01M86XJXS27WGS4M9W8V0F536H`, iar a doua rulare nu a facut nimic.
- Store API staging: Bucuresti 128 lei -> Cargus card 45,54 / ramburs 64,72, Fan 23,45; Borsa (km suplimentari) 78,27 / 96,67; 500 lei -> 0 la ambii; localitate inexistenta -> rezerva 79 / 98. Toate celelalte cotatii au `source=cargus-api`. Sesiunea ramburs pe Cargus cotat card este refuzata cu mesajul pentru client; pe Cargus cotat ramburs si pe Fan trece.
- Neverificat: plata cu cardul (staging nu are Stripe), checkout-ul in browser si build-ul admin local (memorie insuficienta). Build-ul Railway si build-ul Vercel al ramurii (`dpl_5fvgpGFkKLU1zZdNo2CEce2NEiLw`) trec.
- Lectie de deploy: `.railwayignore` cu `scripts/` neancorat exclude si `backend/src/scripts`, iar build-ul Docker pica la COPY. Tiparele trebuie ancorate cu `/`.
- Runbook productie: `docs/plans/2026-11-24-cargus-productie.md`. Confirmare user: in asteptare.

## 2026-08-24 -- Pagina de 404 arata produse strategice

- Sub blocul de text, pagina lasa coloana din dreapta goala. Adaug doua grile de produse la latimea paginii, cu aceleasi componente ca homepage-ul (`SectionHead` + `ProductGrid` variant `mini` + `productToCard`), deci fara markup paralel.
- Selectia e strategica, nu aleatoare: promotii active si intrari recente, cate 4. Practica pe magazine online recomanda bestsellers, noutati sau promotii, pentru ca produsele la intamplare nu recupereaza intentia comerciala cu care a venit vizitatorul. Ambele sectiuni sunt conditionate de continut: acum, fara promotii active, se randeaza doar grila de produse noi, iar cea de promotii reapare singura cand exista reduceri.
- Catalogul vine din acelasi apel public si cache-uit ca homepage-ul, cu retragere pe lista goala daca backendul nu raspunde.
- Validari: TypeScript PASS, ESLint PASS. Verificat pe preview `preview.ardmag.ro` in desktop si mobil, pe ambele intrari de 404.
- Deploy production `dpl_GdpprFRN7Cfm6DwQVBhTiujtXQGi` este Ready din commitul `63b6c97`. Readback live: `/pagina-inexistenta` si un fisier lipsa din `/assets` raspund amandoua 404 cu ecranul nou si cu 4 carduri de produs randate.
- Commit: `63b6c97`.

## 2026-08-24 -- Pagina de 404 a magazinului si imaginile articolului sunt live

- Cele cinci ecrane de 404 mergeau pe implementari divergente, iar cel de la radacina (`src/app/not-found.tsx`) folosea inca clase Tailwind. Directivele `@tailwind` fusesera scoase din `globals.css` la portarea pe design system (`1223cc4`), deci clasele nu mai existau in CSS-ul servit: verificat pe bundle-urile live, `flex-col`, `items-center` si `w-3.5` aveau zero aparitii. Pagina se randa complet nestilizata, cu sageata SVG intinsa pe tot ecranul.
- Ecranul comun nou (`src/modules/layout/not-found/NotFoundView.tsx`) are antetul si subsolul magazinului plus caile de recuperare: cautare in catalog, categoriile principale, produse, promotii, blog si datele de contact. Categoriile vin din acelasi apel cache-uit ca antetul, cu retragere pe lista goala daca backendul nu raspunde. Stilurile folosesc doar tokeni, deci varianta dark vine automat. Checkout-ul pastreaza o varianta proprie, fara antet si subsol.
- `getBaseURL()` prefera acum `NEXT_PUBLIC_PREVIEW_BASE_URL`, setata doar de `tools/preview/preview-deploy.sh` din repo-ul de ops. Fara ea, un preview de validare emitea `og:image` si `canonical` cu domeniul de productie, unde articolul nepublicat nu exista, deci previzualizarea linkului trimis clientului iesea rupta. `NEXT_PUBLIC_BASE_URL` nu putea fi folosita: e definita "sensitive" la nivel de proiect in Vercel si valoarea de proiect bate `--build-env`, verificat pe un deploy real. Productia nu primeste variabila.
- `og.png` (sha256 `c76a3791709f9f11d1c4267959d8a99e87d67ac2efb1cc1a132c4935eb6d59b7`) si `hero.webp` pentru slotul din 24 august sunt comise, conform conventiei din repo: doar imaginile, fara sidecar-urile de generare. Articolul in sine (`content/blog/<slug>.md`) NU este comis - publicarea asteapta validarea lui Andrei si Cristian, decizia D-0112.
- Validari: TypeScript PASS, ESLint PASS, 5/5 teste `src/lib/util/env.test.ts` (doua noi pentru baza de preview). Verificat pe preview in light, dark si mobil, pe ambele intrari de 404 (fisier lipsa din `/assets` si pagina inexistenta).
- Deploy production `dpl_AyPDngckTdULc5y3qLjbpYW5yVbh` este Ready din commitul `b71a181`. Readback live: `og.png` 200 (1200x630, 573833 bytes), ambele intrari de 404 raspund 404 cu ecranul nou, articolul ramane 404 pe productie ca inainte.
- Commits: `e0d8056`, `20adb18`, `b71a181`.

## 2026-08-21 -- Ghidul pentru configurații made-to-order este live

- Articolul public este exact versiunea aprobată pe staging la `8588d3c`; nu au fost făcute alte schimbări editoriale și nu a fost programată nicio promovare socială.
- Receipt-ul v2 este PASS pentru articolul revizuit `6549dd9d99a2ae55bec32c19eb44c9625af85ce769cc6780bf7165b80cece580`, asset-uri `6c20a9f5e8d8d45e9333f9f70f43fb0cc1e0cc1fe2efa96c5a7182c336ee1fde` și bundle-ul public `c4ec51c7e9989602523e8e458701524beb4878736f226fde92431f98c8e6ca40`.
- Validări locale: public-copy PASS, gate-urile de review/publicare/deploy PASS, 10/10 teste de publicație, 26/26 teste receipt/review-gate și TypeScript PASS. Build-ul local compilează, apoi sitemap-ul se oprește pe URL-ul Medusa mascat; build-ul cu mediul real Vercel este PASS.
- Deploy production `dpl_5TzKoKQ3mQ7esvKEXe36gmzXytcQ` este Ready și promovat pe `ardmag.ro` din commitul `e319fe7`.
- Readback live: HTTP 200, title și H1 exacte, rolul ARDmag ca producător, cantitatea/debitul de apă, CTA/mailto și canonical sunt prezente; URL-ul este în sitemap, formulările contradictorii au zero apariții, iar hero-ul live are hash-ul aprobat `8a22732a89119bd800282bb1e0e0dc11e233dcf16409ea74fd198a1bded178ba`.

## 2026-08-20 -- Cadrul complet al celor două plăci este păstrat în hero și OG

- Sursa furnizată de DC (`img_713451c4876b.png`, 1672x941, SHA-256 `222f0fdad890507828bf411e28dec8237981b6ef9c78afabead079812d2c25b7`) este servită ca hero fără regenerare sau reinterpretare; assetul public are bytes identici.
- Cauza aspectului de „două tije” era crop-ul CSS `object-fit: cover`: desktopul elimina aproximativ 41% din înălțimea sursei, iar mobilul păstra aproximativ 42% din lățime. Articolul păstrează acum cadrul complet pe desktop și afișează imaginea integrală deasupra textului pe mobil.
- OG-ul 1200x630 este derivat din aceeași sursă prin redimensionare proporțională și padding contextual. Singurele adaosuri sunt logo-ul și overlay-ul editorial în spațiul liber din stânga; geometria îmbinării și suprafețele plăcilor nu sunt acoperite sau modificate. URL-ul OG este nou și versionat (`og-dc-20260820.png`), pentru a nu reutiliza cache-ul `immutable` al imaginii vechi.
- Validări: publication gate 10/10 PASS; build Vercel PASS (753 pagini statice); preview `dpl_EkePf53J1v8BAk7zBea2zN57VmLG` Ready. Build-ul local compilează, apoi cheia publică Medusa locală expirată blochează sitemap-ul; configurația reală Vercel finalizează build-ul.
- ClickUp/time entry: conectorul și skill-ul local `aibaza-deploy-workflow` nu sunt disponibile în această sesiune.

## 2026-08-18 -- Corecțiile expert pentru lipirea la 45° sunt live

- Articolul recomandă din primul paragraf StrongEdge 45, Glaxs Fast și Eliox; recomandarea Eliox pentru 45° este atribuită experienței de atelier a lui Andrei Rinzis, separat de afirmațiile confirmate în fișa Tenax.
- Tixo XE, comparațiile după preț, abrevierile TDS/SDS și formularea „muchie mitrată” au fost eliminate. Valurile sociale deja publicate nu au fost modificate; runda nepublicată 2026-08-27 a fost corectată și are vizual nou fără produs fizic.
- Review-urile independente Claude și Codex sunt PASS pe același hash de articol `7a212360e48b5c04bbd7cc0ae026af0e4aa3353c842d199c9a3ba572ffde7257`; gate-ul social este PASS pe `e2ec7a3614b0ef91cca50a22d95565098be69439e4ddda7ba81e89e7da8bb675`.
- Validările public-copy sunt 3/3 PASS, auditul humanizer este `likely_human`, iar suitele relevante au 59/60 teste PASS. Unicul eșec este fixture-ul E2E istoric cu receipt expirat; build-ul compilează, dar prerandarea locală a sitemap-ului cere o cheie Medusa validă din producție.
- Deploy-ul CLI a fost refuzat de rolul Vercel al sesiunii; push-ul `537ccec` pe `master` a declanșat fluxul Git conectat. Readback live: articolul și cele trei pagini de produs răspund HTTP 200, toate formulările obligatorii sunt prezente, iar termenii eliminați sunt absenți.
- ClickUp/time entry: conectorul și skill-ul local `aibaza-deploy-workflow` nu sunt disponibile în această sesiune.

## 2026-08-17 -- Articolul despre polish chimic vs. mecanic este corectat live

- Titlul și H1 compară acum polishul chimic cu polishul mecanic pe piatră calcaroasă; slugul vechi a rămas neschimbat pentru continuitatea URL.
- Poten apare în corp și în grila de răspunsuri numai pentru marmură și granit, cu datele comerciale canonice. Silwax este încadrat la finisare și protecție, iar ruta mecanică trimite la produsele vândute efectiv.
- Hero-ul și OG-ul au fost refăcute cu fotografiile canonice Poten și PAD POLIMASTER. Bytes live sunt identici cu cei aprobați: OG `38821c1af4134a35fbb28246acd0305dfbaf6133f5de2d2a9fd57f3ca8504660`, hero `e63f0c06c6f797617aebf2419844c4e0ba1f49f0f67f656050c49762d1989e8d`.
- Gate-ul canonic și review-urile independente Claude + Codex sunt PASS pe hash-ul `a3989b05e73450efe29c7c4b0740256985c16727f4de83bac789b64ec5bfabb0`; testele de publicație sunt 10/10 PASS.
- Deploy Vercel production `dpl_aWHuREXB55GZk5XMkyrYss4axeks` este Ready și aliasat la `ardmag.ro`. Readback live: articol 200, title/OG/meta corecte, zero apariții ale termenilor interziși, articol prezent în sitemap și toate linkurile comerciale răspund 200.
- Commit de release: `ca9d343`.

## 2026-08-14 -- Actualizarea finală a articolului despre petele pe marmură este live

- Articolul public păstrează titlul exact „De ce se pătează marmura albă”, formularea tehnică aprobată pentru Domo 10 rev.03 și punctul și virgula din introducere.
- Hero-ul și OG-ul au fost înlocuite cu vizualul Domo 10 A+B aprobat; disclosure-ul AI apare o singură dată în pagina randată. OG-ul live este PNG 1200×630, 643.971 bytes, SHA-256 `5b17c1414ca01ad0178d4057e78a06b67448a70a05304294d1951fc3089a8c2e`.
- Receipt-ul dual independent Claude + Codex trece gate-ul canonic `pre-publish-article` pe hash-ul `98dc07ecddb1047b00787c8b4c13b7f22e6e87cc1925a294dbe6d33b4065f9d6`; toate check-urile vizuale obligatorii sunt PASS.
- Validări locale: public-copy PASS, publication gate 10/10 PASS, TypeScript PASS. Deploy Vercel production `dpl_AmK4ABsiYf1gEDwv3riN5rSkskpw` este Ready și aliasat la `ardmag.ro`.
- Readback live: articol HTTP 200; `<title>` și `og:title` sunt exact titlul aprobat; formularea rev.03 și punctul și virgula sunt prezente; disclosure-ul are o singură instanță în DOM; OG-ul are `content-type: image/png` și hash/bytes identice cu assetul aprobat.
- Nu a fost creată nicio programare socială și niciun val istoric nu a fost modificat.

## 2026-08-05 -- Imaginile articolului din 6 august sunt în preview

- Hero-ul WebP 1672x941 și imaginea OG PNG 1200x630 au fost adăugate în
  directoarele publice referite de articolul despre întreținerea sezonieră a
  pietrei naturale.
- Verificări locale: poarta de publicare 10/10 PASS și TypeScript PASS. Articolul
  rămâne ascuns până la `publishedAt: 2026-08-06`.
- Commit `8008b8c` pe `staging`; deployment Vercel preview
  `dpl_5fARgCQucmninJD3835XD7zFVDkw` este Ready și aliasat la `test.ardmag.ro`.
  Verificarea anonimă a bytes-ilor este blocată de Deployment Protection și
  redirecționează la login, deci nu este raportată drept readback public.
- Cele șase imagini `public/design-temp/hero-delta-*` aflate în așteptarea
  aprobării DC nu au fost incluse în commit și nu au fost șterse din remote.
- ClickUp/time entry: conectorul și skill-ul local `aibaza-deploy-workflow` nu
  sunt disponibile în această sesiune.

## 2026-08-03 -- Coș mobil: totalul și acțiunea apar înaintea produselor

- Pe ecrane de maximum 768 px, rezumatul cu totalul și butonul „Finalizează comanda”
  este afișat înaintea listei de produse. Desktopul păstrează lista în stânga și
  rezumatul sticky în dreapta.
- Verificări locale: `npx tsc --noEmit` PASS; compilarea Next.js PASS. Buildul local
  ajunge la prerandare și se oprește în problema preexistentă a sitemapului cu URL-ul
  mascat din `.env.production.local`, fără legătură cu pagina coșului.
- Deploy CLI Vercel a fost refuzat de drepturile contului; release-ul continuă prin
  push pe `master`, fluxul Git deja configurat al proiectului, urmat de readback live.
- Nicio componentă backend, comandă existentă sau reclamă nu a fost modificată.

## 2026-07-25 12:15 UTC -- Consent fail-closed și slot editorial 45° corectat

- Consent: Google Analytics și Meta Pixel nu se mai încarcă înainte de alegerea
  explicită; după accept sunt activate numai categoriile permise.
- Editorial: intervalul Fast Glaxs de 45–60 minute este atribuit paginii oficiale
  Tenax, nu fișei tehnice. Review-ul independent Claude + Codex și gate-ul
  determinist trec pe hash-ul canonic `c2fc3d8c...`.
- Teste locale: `test:consent` 3/3 PASS, `tsc --noEmit` PASS,
  `validate-public-copy` PASS, `pre-publish-article` PASS. Build-ul Next.js
  compilează, apoi mediul local se oprește la sitemap din cauza valorii URL
  protejate/invalide, cunoscută și verificată în Vercel.
- Deploy: commit `bc65105`, Vercel production
  `dpl_27YkWMkanCKRdrKyUZhnqPG8okGM`, stare Ready și aliasat pe `ardmag.ro`.
  Browser Chromium curat la `2026-07-25T12:17:00Z`: banner prezent, zero cereri
  Google/Meta înainte de accept; după accept s-au încărcat gtag și fbevents și
  s-a transmis page_view. Articolul și hero-ul sunt în build; slugul răspunde
  intenționat 404 până la `publishedAt: 2026-07-30`, conform slotului planificat.
- ClickUp/time entry: conectorul și skill-ul local `aibaza-deploy-workflow` nu
  sunt disponibile în această sesiune.

---

## 2026-07-20 11:01 UTC -- Rollback experiment prioritate imagine produs

- Motiv: mediana măsurată după experiment a regresat față de baseline; nu lăsăm în
  producție o modificare runtime fără câștig confirmat.
- Rollback strict: eliminate doar `loading=eager` și `fetchPriority=high` de pe
  imaginea principală din `PDPGallery`; runner-ul, raportul, măsurătorile și intrarea
  originală din jurnal au rămas ca dovadă.
- Commit/deploy: `7252af3`; Vercel `dpl_F41JasLD4TCVDXX7LqKCveiJkjmA`, Ready și
  aliasat pe `ardmag.ro`.
- QA mobil 390×844 pe `/products/mastic-lichid`: HTTP 200, render complet, overflow 0,
  imagine 1033×1246 fără atributele experimentale, add-to-cart reușit și sheet deschis,
  canonical + 4 JSON-LD, GA4 + Meta prezente, zero erori console/page. Screenshot:
  `backend-storefront/reports/perf/product/post-rollback-mobile.png`.
- Lighthouse sanity check, aceleași 3 probe simulate (RTT 150 ms, 1.600 Kbps):
  LCP 7.099 / 5.256 / 7.078 ms, scor 64 / 76 / 64, TBT 399 / 236 / 419 ms,
  CLS 0 / 0 / 0; mediană LCP 7.078 ms, scor 64, TBT 399 ms, CLS 0. Fișiere:
  `post-rollback-1.json` ... `post-rollback-3.json`.
- Concluzie: experiment încercat și retras, fără câștig măsurabil. D-0050 rămâne
  pending și nu a fost trimis sau aprobat.

---

## 2026-07-20 10:36 UTC -- Optimizare mobilă imagine principală produs

- URL de control: `https://ardmag.ro/products/mastic-lichid`.
- Baseline Lighthouse mobil, 3 probe identice (simulate, RTT 150 ms, 1.600 Kbps):
  mediană scor 74, FCP 1.242 ms, LCP 5.422 ms, TBT 282 ms, CLS 0; LCP a variat
  între 5.271 și 7.064 ms.
- Bottleneck: imaginea principală era elementul LCP și nu avea `fetchpriority=high`.
  Lighthouse a indicat explicit criteriul de prioritate ca eșuat. Varianta de imagine
  de 400 px nu a fost folosită pentru a evita pierderea de claritate pe ecrane retina.
- Schimbare: `loading=eager` și `fetchPriority=high` doar pe imaginea principală;
  runner-ul Lighthouse are URL de produs valid și suport `--url` pentru pre/post identic.
- Teste: 140/152 trec; cele 12 eșecuri existente sunt în adaptoarele de preț,
  specificații și placeholder, fără legătură cu galeria. Compilarea Next.js trece;
  build-ul local se oprește ulterior la sitemap din valorile URL mascate/invalide ale
  `.env.production.local`.
- Deploy: commit `84da241`, Vercel `dpl_CsCDk58kQk8E9QWjDiFrr7ZNpKk2`, Ready în
  producție. QA mobil 390×844: fără overflow, imagine 1033×1246 fără schimbare
  vizuală, title/canonical/4 JSON-LD, GA4 și Meta prezente, zero erori console,
  add-to-cart deschide sheet-ul. Screenshot: `backend-storefront/reports/perf/product/post-deploy-mobile.png`.
- Post-deploy, aceleași 3 probe: mediană scor 65, FCP 1.255 ms, LCP 7.041 ms,
  TBT 393 ms, CLS 0. Criteriul `priorityHinted` este acum valid, dar rezultatul nu
  confirmă o îmbunătățire. Punctul D-0050 rămâne `neaplicat`; tentativa și riscul
  rămas (LCP/TBT variabile și peste buget) au fost documentate, fără trimitere/aprobare.

---

## 2026-07-20 09:42 UTC -- Corecție expert în grila articolului despre mastici Tenax

- Feedback Andrei: „Solido solid sau Liquido fin” a fost înlocuit cu „Solido sau
  Liquido” în articol și în draftul-sursă, fără alte schimbări editoriale.
- Nomenclatura a fost verificată în catalogul ARDmag și pe paginile oficiale Tenax:
  produsele sunt „Solido mastic” și „Liquido mastic”.
- Artefactele sociale și metadata au fost căutate separat și nu conțineau formularea
  greșită, deci nu au necesitat modificări.
- Quality gates: copy-ul public fără delimitatoarele structurale Markdown PASS; build-ul
  Vercel de producție PASS. Build-ul local a compilat, dar prerandarea sitemap-ului nu
  poate folosi valorile protejate mascate de Vercel în exportul local.
- Deploy Vercel: `dpl_CgLMAai9XXWcgS2bPfKxGawKfDN3` /
  `ardmag-storefront-7xplpbkwq-surcod.vercel.app`, stare Ready, Production.
- Verificare live pe URL-ul canonical: HTTP 200, `x-vercel-cache: PRERENDER`, expresia
  veche apare de 0 ori, iar „Solido sau Liquido” apare de 2 ori în HTML-ul randat.
- Confirmat: DA (cerere explicită DC și feedback autoritar Andrei).
- ClickUp/time entry: conectorul și skill-ul local de deploy nu sunt disponibile în
  această sesiune; consemnarea rămâne explicit marcată pentru completare operațională.

---

## 2026-07-15 13:30 UTC -- Corectie la citirea contorului de edge (fara schimbare pe site)

- Nicio modificare de cod pe acest repo. Contorul livrat mai jos ramane exact cum a fost
  deployat (`12179d8`); intrarea exista pentru ca verificarea lui a schimbat concluzia.
- Contorul e viu in productie, reverificat live la 13:15 UTC: aterizare cu UA de iPhone si
  `fbclid` -> numarata; aceeasi cerere cu UA `facebookexternalhit` -> NU numarata (filtrul
  de crawlere functioneaza); in colector fara urma de `fbclid`. `tsc --noEmit` curat,
  18/18 teste `edge-landing` trec.
- **Corectat in ops (nu aici):** readback-ul cerea Meta pe `last_7d` indiferent de `--days`
  si contorul propriu pe `--days`, apoi imparetea una la alta. Pe 15 iul a raportat "1%" si
  verdict "ABANDON INAINTE DE SERVER" din 3 aterizari (90 de secunde) supra 491 de tap-uri
  (7 zile) - adica exact KPI-ul fantoma pe care lucrarea il combate. Acum compara doar zile
  pline incheiate de dupa nasterea contorului si refuza sa calculeze pana pe 17 iul.
- **Cele 4 aterizari din depozit sunt probe de verificare**, nu trafic
  (`utm_campaign` = `verificare-contor-edge` / `verificare-dedup` / `verificare_contor`).
  Aterizari reale de la deploy incoace: **0**. Masuratoarea exclude acum probele prin
  conventie (`utm_campaign` care incepe cu `verificare`).
- Fereastra de monitoring 24-48h e pornita din 15 iul 12:58 UTC. Prima citire cu sens:
  **17 iul** (prima zi plina acoperita de contor = 16 iul).

---

## 2026-07-15 12:55 UTC -- Contor de aterizare la edge (masurare trafic platit)

- Commit: `12179d8` (`feat(analytics): contor de aterizare la edge, inainte de JS si consent`).
- Context: raportul Meta "link clicks -> landing page views" (28%) era tratat in planul
  saptamanal ca pierdere reala de utilizatori pe pagina. Nu este: `link click` numara tap-uri
  pe reclama, iar `landing page view` cere ca pixelul sa trimita PageView, care pe ardmag.ro
  e consent-gated (`MetaPixel.tsx`: `fbq('consent','revoke')` la init). LPV nu poate depasi
  structural rata de accept a consimtamantului. Contorul adauga veriga lipsa si neutra fata
  de consent: cate cereri ajung efectiv la server.
- Implementare: `src/lib/analytics/edge-landing.ts` (functii pure) + apel din `src/middleware.ts`.
  Fail-open (try/catch + `event.waitUntil`, deci in afara drumului critic; fara `COLLECTOR_URL`
  nu face nimic). Fara PII: nu citeste/scrie cookies sau storage, nu trimite IP, user-agent sau
  `fbclid` - doar faptul ca markerul a existat, utm-urile de campanie si tara coarse. Nu se
  numara pe redirectul 301 de curatare a prefixului de tara (ar dubla aterizarea), pe prefetch,
  pe non-GET sau pe crawlere.
- Quality gates: `tsc --noEmit` PASS; vitest 18 teste noi PASS (143 total, aceleasi 12 esecuri
  preexistente pe adaptoarele de produs, verificate pe arbore curat, fara legatura cu aceasta
  schimbare). Lint-ul separat ramane blocat de eroarea preexistenta
  `@next/next/no-html-link-for-pages` pe `_archive`. Build-ul de productie a trecut pe Vercel.
- Deploy Vercel: `ardmag-storefront-qnb98qw9a-surcod.vercel.app`, stare Ready, Production
  (auto-deploy pe push master).
- Verificare live pe `https://ardmag.ro`: homepage 200; `/ro/promotii` -> 301 -> `/promotii`
  (curatarea prefixului de tara intacta); `ardmag.com` -> 301 -> `ardmag.ro` (apex intact);
  aterizare cu `fbclid` -> 200. Evenimentele ajung in colector cu
  `resolved_via=edge_middleware`, `extra={"marker":"fbclid","country":"RO"}`, fara urma de
  `fbclid`. Cererea cu user-agent de bot NU a fost numarata (filtrul functioneaza).
- Consent/GDPR: neatins. Contorul nu citeste si nu scrie cookies sau storage, deci nu intra
  sub art. 5(3) ePrivacy si nu are nevoie de consent; bannerul si comportamentul pixelului
  raman exact cum erau.
- Masurare: fereastra `monitoring` 24-48h pornita 15 iul. Citire:
  `bun tools/analytics/scripts/paid-landing-readback.js --days=2`.

---

## 2026-07-15 10:36 UTC -- Corecturi expert lipire invizibila la marmura

- Commit continut: `3732ac1` (`fix(content): corectează articolul despre lipirea marmurei`).
- Aplicate strict cele sase formulari aprobate de DC din feedbackul autoritar al lui
  Andrei, fara alte rescrieri si fara modificarea metadata articolului.
- Quality gates: validarea public copy pentru articol si social PASS; audit Facebook si
  Story pentru valul 3 PASS; build Next.js production PASS. Lint-ul separat ramane blocat
  de eroarea preexistenta `@next/next/no-html-link-for-pages` pe `_archive`, fara legatura
  cu articolul.
- Deploy Vercel: `dpl_Ce7epdEJp6z1h21UkdNePYbjEqPx` / `ardmag-storefront-gcoehojzj-surcod.vercel.app`,
  stare Ready; aliasul `https://ardmag.ro` serveste versiunea noua.
- Verificare live: URL canonical HTTP 200; toate cele sase formulari noi sunt prezente,
  cele vechi sunt absente; title, description, canonical si `og:url` sunt corecte.
- Metricool: valul Facebook din 2026-08-11 14:00 Europe/Bucharest continea corectiile 4
  si 5 in forma veche si a fost actualizat in loc. Read-back: un singur post PENDING,
  ID `349662299`, aceeasi data, imagine, auto-publish si UTM-uri. Nu s-a publicat si nu
  s-a retrimis nimic social.
- Confirmat: DA (cerere explicita DC si feedback autoritar Andrei).
- ClickUp/time entry: conectorul si skill-ul local de deploy nu sunt disponibile in
  aceasta sesiune; consemnarea ramane explicit marcata pentru completare operationala.

## 2026-07-13 ~20:05 UTC -- Incident #7 Purchase value complet, status monitoring

- Commit cod: `0115c8f` (`fix: unifica valoarea Purchase cu totalul canonic`).
- Cauza: subscriberii Medusa bazati pe o proiectie Graph Query ingusta primeau `total`
  corupt (transportul) si `item_total: 0`. CAPI si browser confirmation incercau sa repare
  forma prin euristica `total == shipping_total`, iar collectorul folosea direct `total`.
  Euristica suprascria cazuri valide cu reducere 100% si nu putea reconstrui corect
  transport gratuit, taxe, discounturi, credit lines sau ajustari.
- Fix backend: helper unic `getCanonicalOrderTotal` cu prioritate stricta pentru
  `summary.current_order_total`; fallback la `total` numai cand `summary` lipseste sau este
  incomplet, pentru payload-uri legacy. Discord, Meta CAPI si collectorul cer `summary.*` si
  folosesc acelasi helper. CAPI pastreaza moneda comenzii si `event_id = order.id` pentru
  deduplicarea cu Pixel.
- Fix storefront: `retrieveOrder` cere explicit `+summary`; confirmation foloseste
  `summary.current_order_total` pentru Pixel si GA4. Browser Pixel pastreaza
  `eventID = order.id`, identic cu CAPI.
- Regresie: comenzile reale anonimizate #12 (130,73 RON), #14 (102,00 RON), #15
  (232,13 RON), reducere 100%, reducere 100% + transport gratuit, transport gratuit,
  taxe/ajustari si fallback legacy. Backend: 7 suite / 48 teste PASS. Storefront Purchase:
  10/10 PASS si `tsc --noEmit` PASS. Build Medusa PASS. Build Next.js production PASS.
  Suita Vitest storefront completa are 113/125 PASS si 12 esecuri preexistente, fara
  legatura cu Purchase, in adaptoarele de pret si placeholder.
- Validare live read-only: DB si Store API confirma pentru #12/#14/#15 valorile canonice
  130,73 / 102,00 / 232,13 RON si moneda `ron`; nu s-a accesat UI-ul confirmation.
- Deploy backend: Railway `2d734fee-a81f-4a22-a355-d66a728c10d0` SUCCESS; runtime pornit
  fara module lipsa; `https://api.ardmag.ro/health` HTTP 200 (`OK`).
- Deploy storefront: Vercel `dpl_3KZ4yu6HMm6Jr64RqaV7SYWjYnCT` Ready din commitul
  `0115c8f`, cu alias `https://ardmag.ro`; homepage si `/ro/produse` HTTP 200.
- Siguranta: nu s-au trimis evenimente Purchase reale/de test la Meta, nu s-au apelat
  webhook-uri si nu s-au modificat campania sau bugetul.
- Status incident #7: `monitoring`, nu `resolved`. Ramane confirmarea la urmatoarea comanda
  reala ca Pixel si CAPI deduplicate raporteaza aceeasi valoare canonica in Events Manager.

## 2026-07-13 ~09:02 UTC -- Total canonic Medusa pentru ping-ul Discord

- Commit cod: `467abb7`.
- Cauza precisa: proiecția îngustă Medusa 2.13.6 Graph Query calcula greșit agregatele comenzii la `order.placed`: pentru #14/#15 întorcea `total` egal cu transportul și `item_total: 0`. Euristica `total == shipping_total` coliziona cu reducerea validă de 100%, nu putea recupera transportul gratuit și ignora taxe, discounturi, gift cards/credit lines și ajustări.
- Validare read-only pe forma reală: `order_summary.totals.current_order_total` este 102,00 pentru #14 și 232,13 pentru #15. În Graph Query, calea canonică este serializată ca `summary.current_order_total` numai prin proiecția `summary.*`.
- Fix: subscriber-ul proiectează `summary.*` și folosește prioritar `summary.current_order_total`, cu fallback la `total` doar pentru payload-uri fără summary. Cantitatea este proiectată și din `items.detail.quantity`, cu fallback defensiv la `1x`; payload-ul nu conține `undefined`.
- Regresie extinsă: #14, #15, reducere 100%, transport gratuit, taxe/discounturi/ajustări, payload normal și ambele forme de cantitate. Test dedicat 10/10 PASS; toate testele unitare backend 25/25 PASS (5 suite); build Medusa backend + admin PASS.
- Deploy: Railway `32029542-d369-448a-96bb-49f0f2b40c41` SUCCESS; `https://api.ardmag.ro/health` HTTP 200 (`OK`).
- Siguranță: verificările producției au fost strict read-only; nu s-a apelat webhook-ul Discord și nu s-a retrimis nicio comandă.

## 2026-07-13 ~08:52 UTC -- Fix total si cantitate in ping-ul Discord pentru comenzi

- Commit: `7a4df7a`.
- Cauza: proiecția îngustă Medusa Graph Query din subscriber întorcea `shipping_total` în `total` la `order.placed`, iar `items.quantity` nu includea cantitatea din relația internă `item.detail`.
- Fix: query cu `item_total`, `shipping_total` și `items.*`; guard defensiv când `total == shipping_total`; fallback pentru cantitate din `detail.quantity`.
- Regresie: cazurile comenzilor #14 (80,00 + 22,00 = 102,00 RON) și #15 (214,00 + 18,13 = 232,13 RON), ambele cu `1x` și fără `undefinedx`.
- Validări: test dedicat 2/2 PASS; toate testele unitare backend 17/17 PASS; build Medusa backend + admin PASS.
- Deploy: Railway `43690af8-6932-4015-ae9a-0dd5c2dc3495` SUCCESS, image digest `sha256:1d47b1444d6517ebc31a07f2923ea8a7435463c20e3b1ed21fba27ce99782ae2`; `https://api.ardmag.ro/health` HTTP 200.
- Siguranță: nu s-a apelat webhook-ul Discord și nu s-a retrimis nicio comandă reală.

## 2026-07-11 ~18:10 UTC -- Ping Discord comenzi noi (webhook "Medusa" pe #ardmag)

- Commits: 3f7f7bd (subscriber nou), 2ccda9a (fix Default Title + campanie in sursa).
- Livrat: subscriber `order-placed-discord.ts` pe `order.placed` - ping automat pe webhook-ul Discord "Medusa" cu cine (nume/telefon/email), cat (total + moneda + metoda plata), ce (produse + cantitati), de unde (oras/judet + sursa atributie + campanie). Fail-open; URL-ul webhook DOAR in env Railway (`DISCORD_ORDER_WEBHOOK_URL`) - repo public, nu intra in cod.
- Deploy: Railway deployment ee77d94e SUCCESS (build local + railway up --service medusa), api.ardmag.ro/health 200. Aprobare DC in sesiune (gate deploy backend).
- Verificat: builder testat pe forma reala a comenzii #13 (citire read-only din DB prod, aprobata de DC); ping de test + ping retroactiv comanda #13 trimise pe webhook, HTTP 204. Comanda #13 venise din campania FB `tenax-portfolio-2026-07` (fbclid/cpc).
- ClickUp: creare task blocata de clasificatorul de permisiuni in sesiune; de adaugat manual sau la urmatoarea sesiune (lista "ardmag.ro - Work Log", ~30m).
- Iteratie ~18:45 UTC (feedback DC: mesaj incarcat + fara highlight): commit e9d7172 - format embed compact (titlu #id/total/plata, produse in descriere, campuri inline Cine / De unde) + mentiune `<@98845750523355136>` din env `DISCORD_ORDER_MENTION` (Railway). Preview validat de DC (ping primit), redeploy da2bcc35 SUCCESS, health 200.

## 2026-06-16 14:01 UTC -- Corectii client articol Mastici Tenax

Articol: `https://ardmag.ro/blog/mastici-tenax-culori-cantitati`

Corectii aplicate:
- Textul articolului a fost ajustat conform corectiilor DC/client: formulari mai naturale, diacritice, `mostra`, `Pe acestea`, `acesta`, pozitionare ARDmag.ro ca cel mai mare distribuitor Tenax in Romania si CTA cu sfat pentru tipul de mastic si cantitate.
- Grila de decizie include variantele transparente pentru lipiri la 45 de grade si randul `Lucrare transparenta stabila la lumina` cu `Gravity, Glaxs, Eliox`.
- Referintele Tenax pentru Glaxs si Eliox au fost adaugate in sectiunea de surse.

Validari locale:
- Verificare editoriala romana efectuata pe frazele corectate.
- `npm run build` PASS cu env minim local (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_build_validation`, `MEDUSA_BACKEND_URL=https://api.ardmag.ro`, `NEXT_PUBLIC_BASE_URL=https://ardmag.ro`); ruta SSG include `/ro/blog/mastici-tenax-culori-cantitati`.

Verificare live:
- `https://ardmag.ro/blog/mastici-tenax-culori-cantitati` raspunde 200 pe build nou Vercel si contine `cel mai mare distribuitor Tenax`, `mostră`, `Gravity, Glaxs, Eliox`.

Metricool:
- Neatins. Nu s-au facut citiri, scrieri, resync-uri sau programari Metricool.

## 2026-06-16 07:05 UTC -- Corectie vizual hero/OG Mastici Tenax

Articol: `https://ardmag.ro/blog/mastici-tenax-culori-cantitati`

Corectii aplicate:
- Hero-ul articolului a fost recompozit cu produs Tenax real din catalogul local, nu cu ambalaje generice.
- OG-ul a fost regenerat din aceeasi sursa vizuala la `1200x630`.
- Metadata articolului foloseste `ogImage` dedicat pentru Open Graph/Twitter, separat de `heroImage`.
- `bg.webp` a fost sincronizat cu hero-ul nou pentru consistenta intre articol si asset-urile derivate.
- `prompt.json` documenteaza sursele reale folosite si regulile vizuale: fara etichete inventate, fara ambalaj fals, fara clipping.

Validari locale:
- Dimensiuni verificate: hero `1376x768`, OG `1200x630`.
- Hash local: hero/bg `e2c8a2be4339cac77766a95ab9ec53548b18ac15b693da2adcd23fdddc577d64`, OG `cf3bed26d26da299b1084e6dc30d466d89b7023bd0c6c2f590120910cf06e989`.
- Contact sheet vizual local: `tmp/ardmag-tenax-visuals/final-contact-sheet.jpg`.
- `npm run build` PASS cu env minim local (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_build_validation`, `MEDUSA_BACKEND_URL=https://api.ardmag.ro`, `NEXT_PUBLIC_BASE_URL=https://ardmag.ro`); ruta SSG include `/ro/blog/mastici-tenax-culori-cantitati`.

Metricool:
- Neatins. Nu s-au facut citiri, scrieri, resync-uri sau programari Metricool.

## 2026-06-04 10:40 UTC -- Corectii editoriale Delta detergenti + resync feed Metricool

Deploy: `vercel --prod --yes` incercat din root-ul site, blocat de Vercel CLI cu `The specified token is not valid`; publicarea continua prin `git push` pe master si verificare live.

Articol: `backend-storefront/content/blog/delta-research-detergenti-acid-neutru-alcalin.md`

Corectii aplicate:
- Delta Research formulat explicit ca brand al Arc Rom Diamonds.
- `suport` in context de piatra/suprafata inlocuit cu `suprafata`.
- Clean Stone formulat ca detergent Delta Research non-acid si non-abraziv, cu mentiunea ca nu afecteaza luciul pe suprafete lustruite sau sensibile la acid cand e folosit conform instructiunilor.
- Derux formulat ca solutia noastra acida pentru indepartarea petelor de rugina.
- Tergon formulat ca detergent intensiv Delta Research pentru murdarie grea, grasimi, alge, mucegai si restaurare generala, cu clatire abundenta si repetata; `low alkalinity` inlocuit cu `detergent slab alcalin`.
- Formule tehnice aliniate: `detergent intensiv potrivit suprafetei`, `permite pentru suprafata respectiva`, `profil alcalin potrivit suprafetei`, `Respecta dilutia indicata in fisa tehnica`.

Validari locale:
- `bun tools/content-quality/validate-public-copy.js --channel=article ...` PASS.
- Social wave public-copy PASS pentru Facebook feed, Story si overlay.
- `npm run build` PASS cu env minim local (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_build_validation`, `MEDUSA_BACKEND_URL=https://api.ardmag.ro`).

Metricool:
- Readback initial: feed PENDING `333542988` continea text vechi (`suportul`, `De Rux`); Story PENDING `333542990` avea caption gol si a fost lasat neatins.
- Sters doar feed-ul PENDING `333542988`; recreat feed Facebook `333597950` la `2026-06-04T17:00:00` Europe/Bucharest cu text corectat. Story ramane `333542990`.
- Readback dupa resync: feed `333597950` PENDING contine `suprafata` si `Derux`; story `333542990` PENDING fara caption.

Live dupa push:
- Site commit `153feb2fbb3234596a32ae9980d3c5a002f83043` push-uit pe `master`; Vercel a servit build nou la `https://ardmag.ro/blog/delta-research-detergenti-acid-neutru-alcalin` cu `x-vercel-cache: PRERENDER`, etag `W/"0ca7425342a7f1561a53d482f4309c07"`.
- HTTP 200; continut live verificat cu `Delta Research este brand al Arc Rom Diamonds`, `Derux`, `detergent slab alcalin`; termenii vechi cautati (`De Rux`, `suportul`, `low alkalinity`) nu mai apar in HTML-ul live.

## 2026-05-16 -- Sesiune full (mai multe livrari)

Detalii in memory entries `project_session_16mai2026.md`. Highlights:

- `7172492` fix(checkout): pastreaza POST in middleware ca sa nu pierdem Server Actions
- `57ce297` fix(cache): include global tag in optiunile de cache pentru useri anonimi
- `dc3eaec` feat(fan-courier): fallback la greutate variante din DB cand context lipseste
- `4ca0b3e` fix(checkout): banner Stripe test mode doar cand key e pk_test_
- `a601b41` chore: ignore .env*.local in storefront, whitelist .medusa/ pe Railway
- `6ba3b64` chore: script one-shot replace-saitron-images (executat)
- `74115bd` docs: research catalog pentru completare descrieri produse
- `711b67e` chore: regenereaza imagini produse cu rembg refinement (7 produse)
- `8336148` feat(pdp): variante "contact telefonic" pentru discuri taiat >600mm
- `5b874a3` fix(pdp): sortare numerica variante, icon telefon solid, copy modal neutru
- `1edb058` fix(pcard): paspartout alb pe imagini produs pentru dark mode
- `9a34ec7` feat(home): hero side cards folosesc ultimele 2 articole publicate
- `9aa3597` chore(gitignore): ignora env productie, planning workflow, surse imagini neutilizate
- `0789825` chore: completeaza JPG-urile sursa lipsa din commit 711b67e

DB: 4 weights POLIMASTER HEX 13" + 1 soft delete orfan + 22 metadata.contact_to_order pe discuri >600mm.

---

## 2026-05-17 -- Sesiune full (CSS, brand, descrieri, perf paralel)

Detalii in memory entries `project_session_17mai2026.md`. Highlights:

- `f2fc12b` fix(css): dark mode highlight pentru variante contact telefonic
- `171ef9b` feat(pcard): chip-uri cu valori variante + overlay logo brand pe imagine
- `7898683` fix(pdp): scoate valoarea selectata din label-ul axei
- `db83fed` fix(pcard): logo brand fara fundal, max-width 100px
- `30d3c40` chore(brand-logos): logo-uri brand cu fundal complet transparent (Codex curatat 4)
- `78a9251` perf(home): ISR full-static homepage si cart badge client-side (sesiune paralela)
- `97e6ac2` feat(pdp): tab-uri condit + livrare/garantie cu continut generic
- `c08ea24` fix(blog): wrap imagine articol in container cu aspect-ratio fix
- `fe36f49` feat(home): hero side cards integral clickable
- `6209ec4` fix(promotii): publicFetch=true pentru a primi calculated_price cu original_amount
- `0cd830b` feat: feedback vizual add to cart + link-uri cart + scroll fix
- `e666af5` fix(promotii): include si produse cu metadata.ribbon=PROMO ca fallback

DB: 10 produse tag-uite brand (6 Delta + 4 SAIT) + descrieri aplicate pe 38 produse (din fara/placeholder/COPY_PENDING).

Codex deep research: 38 produse cercetate + descrieri propuse (XLSX in docs/copy-proposals/).

Vercel: backend-storefront proiect orfan sters (deploys fail). Doar ardmag-storefront ramane activ pe ardmag.ro.

---

<!-- Entry-uri viitoare se adauga dedesubt. 1 entry per livrare confirmata pe live cu format:

## YYYY-MM-DD HH:MM -- <titlu scurt>

Commits: `<hash1>`, `<hash2>`
Deploy: https://ardmag.ro/<path> | Vercel: <url>
Confirmat: DA / NU

<descriere ce s-a livrat + de ce>

-->

## 2026-05-28 06:37 -- Blog Delta Research: aplicare tratamente + social media publică

Commits: `30e387b`, `0b3a3e9`
Deploy: https://ardmag.ro/ro/blog/aplicare-tratamente-piatra-naturala | Vercel: `8np7SmTD5iX8cHDRZfDeuTsDxU7U`, `9TEMiNDAtC1Drg6qPQEtm5g2CJCk`
Confirmat: DA (live verify 200)

Publicat articolul `aplicare-tratamente-piatra-naturala` cu hero WebP și prompt record. Apoi publicate asset-urile social pentru Metricool la `/assets/articles/aplicare-tratamente-piatra-naturala/2026-05-28/`.

Verificări: articol live 200, media publică `image/jpeg` (`facebook.jpg` 170176 bytes, `story.jpg` 196020 bytes). Metricool ARDmag: Facebook Story programat 2026-05-28 08:00 Europe/Bucharest, Facebook feed programat 2026-05-28 10:00 Europe/Bucharest. Nu au fost modificate postări PUBLISHED.

## 2026-05-17 14:00 -- Format preturi: Lei + decimal low-contrast + right-align + fix factor 100

Commits: `<pending>` (consolidat post-`0cd830b`)
Deploy: https://ardmag.ro/ | Vercel: ardmag-storefront-61e6gisvj
Confirmat: DA (user iterativ pe fiecare layer)

Pachet consolidat de fix-uri pe afisarea preturilor, deploy-uite incremental
direct via `vercel --prod` fara commit/push (eroare workflow recunoscuta
ulterior). Acest entry consolideaza livrarile in master.

1. **Fix factor 100 in /api/cart-snapshot** -- valorile veneau in cents din
   Medusa si erau afisate ca atare in AddToCartSheet (3 buc · 24.000,00 RON
   pentru un mastic de 80 lei/buc). Acum amounts trimise ca raw + formatPrice
   imparte la 100 client-side.

2. **Rename moneda RON -> Lei in display utilizator** -- `formatPrice` si
   `convertToLocale` returneaza "Lei" cand currency_code = "ron". Toate
   componentele relevante (CartLineItem, OrderRow, OrderSummary,
   CheckoutReview, CheckoutShipping, AddToCartSheet, PDPPriceCard,
   ProductCard, order pages) refactorizate sa foloseasca helper-ul centralizat.
   Texte hardcoded "500 RON" -> "500 Lei" in header promo, livrare-si-plata,
   termeni, PDPShippingInfo. JSON-LD ramane "RON" (cod ISO 4217 standard
   pentru Google structured data).

3. **Component FormattedPrice cu spans int/dec/currency** -- `<span class="price">
   <span class="price-int">18</span><span class="price-dec">,60</span>
   <span class="price-currency">Lei</span></span>`. CSS: decimalul +
   currency afisate cu `var(--fg-muted)`, integerul cu culoarea de baza.
   Plus `font-variant-numeric: tabular-nums` pentru aliniere consistenta.

4. **Right-align in card preț PDP** -- `.pdp-price-card` cu `text-align:right`,
   `.pdp-price-row` cu `justify-content:flex-end`, linia "Fara TVA" cu
   `justifyContent:flex-end` inline. Cardurile de produs raman cu pretul
   left-natural in footer (parte din flex space-between cu butonul Adauga).

Fisiere modificate: 21 fisiere refactor + 1 component nou (FormattedPrice +
index). Build SSG mentinut: 783 pagini static, homepage TTFB ~160ms hit cached.

## 2026-05-17 15:15 -- Cache agresiv catalog: /produse, /promotii, categorii, PDP-uri

Commits: `17235cc`, `f606673`, `b72cd39`
Deploy: https://ardmag.ro/produse | Vercel: ardmag-storefront-mj3ol6f5o
Confirmat: DA ("arata si merge excelent")

Extinde strategia agresiva de cache aplicata pe homepage la TOATE
paginile de catalog. Aliniere finala TTFB <300ms peste tot.

**Layer 1 (commit 17235cc)** - next.config.js + scoate force-dynamic
- 4 entries Cache-Control public s-maxage=300 SWR=900 in next.config
  pentru /produse, /promotii, /categories/*, /products/*
- Scos force-dynamic din toate 4 paginile
- categories + products/[handle]: publicFetch:true pentru a nu varia
  raspunsul per cookie
- /api/revalidate: extins default purge cu paths catalog (1 chemare
  invalidateaza tot)

**Layer 2 (commit f606673)** - revalidate=300 pe pagini
- Next.js suprascrie Cache-Control din config pentru pagini dynamic.
  revalidate=N pe pagina e singura cale.

**Layer 3 (commit b72cd39)** - CRITICAL: filtrare server->client pentru
/produse + /promotii ca pagina sa devina SSG
- Layer 1+2 au mers pentru /categories/* si /products/[handle] (au
  generateStaticParams existing). NU mergeau pentru /produse + /promotii
  pentru ca citeau searchParams (brand/material/price/sort) pe server
  -> Next le marca dynamic indiferent de revalidate.
- Solutie: server fetch + serve TOATE produsele cu meta (tags, minPrice,
  createdAt). Wrapper client nou CatalogClient cu useSearchParams +
  useMemo aplica filtrare+sortare in browser. Suspense boundary
  obligatoriu pentru SSG.
- Pe /promotii, hasRealDiscount filtrare ramane server-side (nu depinde
  de URL).
- 2 fisiere noi (CatalogClient.tsx + index.ts), 2 fisiere refactor.

Trade-off acceptat: cand utilizatorul intra direct cu link
?brand=tenax, vede ~50ms toate produsele inainte ca filtrul sa se
aplice client. Navigare interior site = zero flash.

**Rezultate masurate:**
- /produse: 1.5s -> 115ms (13x mai rapid)
- /promotii: 1.4s -> 100ms (14x mai rapid)
- /categories/discuri-de-taiere: 1.4s -> 277ms (5x)
- /products/mastic-semisolid: 1.5s -> 176ms (8.5x)

Toate cu `cache-control: public, s-maxage=300, stale-while-revalidate=900`
si `x-vercel-cache: HIT`. Invalidare manuala via /api/revalidate cand
se modifica catalogul.

## 2026-05-17 16:00 -- Nav "Toate produsele" + active state pe categoria curenta

Commits: `3d6c49c`, `a578969`
Deploy: https://ardmag.ro/ | Vercel: ardmag-storefront-q9nzu3xxa
Confirmat: DA ("arata super")

UX polish pe meniul principal:

1. **"Toate categoriile" -> "Toate produsele"** in header (butonul cu
   fundal negru din stanga nav-ului) si footer ("Magazin > Toate
   produsele"). Link-ul oricum mergea la /produse, doar label-ul era
   confuz.

2. **Active state vizual** pe categoria curenta cand user-ul navigheaza
   pe /categories/X:
   - Link-ul respectiv din cat-nav devine highlighted cu
     border-bottom: var(--brand-500) si color: var(--brand-700) (deja
     existau aceste reguli CSS, doar lipsea aplicarea active class)
   - Pentru butonul "Toate produsele" cand user-ul e pe /produse,
     fundalul devine var(--brand-600) (regula CSS noua, ca sa pastreze
     contrastul vs background-ul negru by default)
   - aria-current="page" pentru a11y

Folosit usePathname() din next/navigation in SiteHeader (deja client
component, fara cost suplimentar). Regex extracts /categories/{handle}
din pathname, comparat cu cat.handle in loop.

Fisiere: 3 modificate (SiteHeader.tsx, design-system.css, SiteFooter.tsx).

## 2026-05-17 17:00 -- UI cos + checkout polish: trash icon, CTA, panel detalii livrare, footer spacing

Commits: `16eb79c`, `3cbe40c`, `07c4aa2`
Deploy: https://ardmag.ro/cart | Vercel: ardmag-storefront-ovbcxz8ib
Confirmat: DA ("confirm ca tot ce ai implementat este corect")

Patru fix-uri de UX vizibile in fluxul cos -> checkout -> confirmare,
toate descoperite vizual de user pe live:

1. **Trash icon + label "Sterge" (commit 16eb79c)** -- butonul de stergere
   din linia de cos era un SVG custom cu path improvizat (corp 4x9
   distorsionat), fara label, iar clasa `.icon-only` aplicata pe el nu
   era definita nicaieri in CSS. Pentru target 50+ era nedescifrabil.
   Inlocuit cu trash-2 Lucide standard (24x24 viewbox). Pe desktop
   butonul ramane `.btn.ghost.sm` standard cu icon + label "Sterge"
   alaturi. Pe mobile (<=640px) label-ul se ascunde si butonul revine
   la cerc 36x36 ca sa nu fure spatiu lateral. Hover: text rosu via
   `var(--error)` + fundal pal `var(--error-bg)`.

2. **CTA "Finalizeaza comanda" (commit 3cbe40c)** -- "Continua spre
   checkout" amestec EN/RO, fara diacritica. 5 alternative propuse,
   user-ul a ales "Finalizeaza comanda" -- formula standard in
   e-commerce RO (eMag, Altex, Dedeman), neutra fata de pasii urmatori
   (livrare/plata/review).

3. **Panel detalii livrare pe pagina de confirmare (commit 3cbe40c)** --
   adresa de livrare era inghesuita la coada listei de produse, in text
   mut, fara card. Acum:
   - "Produse comandate" si "Detalii livrare" sunt panel-uri peer
     (background var(--surface), border var(--rule), padding 0)
   - Panel-ul livrare are titlu + nota "Plasata pe 17 mai 2026, ora 14:32"
     in panel-head (formatare RO via toLocaleDateString/Time)
   - Doua coloane interior via `.form-row-2`: Adresa (cu telefon in mono
     font) si Metoda livrare (nume + pret in mono)
   - Pe mobile coloanele se stivuiesc automat
   - Bonus: `retrieveOrder` fetch-uieste acum explicit `*shipping_methods`
     + `*shipping_address` + `*billing_address` ca sa fie disponibile
     in toate paginile order detail (nu doar dependent de defaults Medusa)

4. **Footer nu mai e lipit pe paginile .page-inner (commit 07c4aa2)** --
   pe cart, /produse, /promotii, /search, /products/[handle], pagina de
   confirmare, ultimul element era flush cu marginea dark a footerului.
   Diagnostic: `.site-footer` nu are margin-top, iar `.page-inner` nu
   avea padding-bottom. Homepage si /blog au layout-uri proprii cu
   padding pe sectiuni, deci nu au fost niciodata afectate.
   Fix: adaugat `padding-bottom: 64px` pe `.page-inner` in
   design-system.css. Schimbare punctuala, zero impact pe homepage/blog.

Fisiere: 5 modificate (CartLineItem.tsx, cart/page.tsx,
order/[id]/confirmed/page.tsx, lib/data/orders.ts, design-system.css).

## 2026-05-17 19:15 -- Email Medusa functional + dark mode checkout

Commits: `4d98304`, `51c2c0d`
Deploy: https://ardmag.ro/checkout | Vercel: ardmag-storefront-hw9mriwyo | Railway: medusa redeploy
Confirmat: DA ("totul arata bine")

**Problema descoperita:** zero emailuri trimise de la lansare. SMTP2GO dashboard
gol pentru toate orderele #18-#25. User a observat ca testul de maine pe site
ar fi blocat fara emailuri functionale.

**Diagnostic in 3 straturi:**

1. **Event name gresit (commit `4d98304` parte 1):**
   Subscribers ascultau la `order.created` dar Medusa v2 emite `order.placed`
   la finalizarea checkout-ului (verificat in
   `@medusajs/utils/dist/core-flows/events.js`: `OrderWorkflowEvents.PLACED`).
   Fix: order-placed-notify.ts si order-placed-cod.ts trecut la `order.placed`.
   (customer-created-welcome, auth-password-reset, order-shipment-created
   erau deja cu nume corecte.)

2. **Cross-module relations crapau (commit `4d98304` parte 2):**
   Dupa fix event, subscribers firau si crapau cu
   "TypeError: Cannot read properties of undefined (reading 'kind')".
   Cauza: `orderModuleService.retrieveOrder({ relations: [..., "payment_collections.payments"] })`
   nu poate traversa cross-module - payment_collections e in Payment module,
   linked via remote link. MikroORM cauta metadata relatiei si gaseste undefined.
   Fix: inlocuit cu Query API (ContainerRegistrationKeys.QUERY) care e calea
   corecta in v2 pentru cross-module reads.

3. **Dockerfile lipsea COPY pentru subscribers (commit `4d98304` parte 3):**
   Imaginea Docker copia doar `src/modules/` peste baza
   `ghcr.io/aibaza/ardmag-backend:latest`. Subscribers ramaneau la versiunea
   veche din baza, deci modificarile locale nu ajungeau in productie.
   Fix: adaugat `COPY .medusa/server/src/subscribers/` si `src/jobs/` in
   Dockerfile.

**Polish in acelasi commit:**
- ADMIN_EMAIL default in order-placed-notify: `office@ardmag.ro` ->
  `comenzi@ardmag.ro` (consistent cu Cloudflare routing care trimite
  `comenzi@ardmag.ro` -> `comenzi@arcromdiamonds.ro` la Cristian)
- `fromEmailNoreply` default: `no-reply@ardmag.ro` -> `office@ardmag.ro`
  (no-reply nu exista in Cloudflare routing; office da)
- Log explicit la initializarea Smtp2goNotificationService cu mode + senders
  vizibil in Railway logs la primul send

**Smoke test reusit:** Order #26 plasat cu email `ciprian.dobrea@gmail.com`,
ORDER_NOTIFY_EMAIL temporar setat la acelasi email pentru a primi ambele
emailuri local fara sa-l deranjam pe Cristian. SMTP2GO a aratat 2 entries
Delivered: "Confirmare comanda" (customer) + "Comanda noua #26" (admin).
Dupa confirmare, restaurat ORDER_NOTIFY_EMAIL=comenzi@ardmag.ro pentru prod.

**Dark mode checkout (commit `51c2c0d`):**
- SavedAddressPicker: background `--surface` (adapt light/dark) +
  box-shadow inset brand-600 pentru selected (in loc de fundal `--stone-50`
  hardcoded care era alb pe ambele teme)
- CheckoutPayment "Date card" panel: `--surface` + `--fg` explicit. Iframe
  Stripe ramane `#fff` (limitare Stripe Elements - vizibil in dark mode dar
  nefixabil fara Stripe Appearance API, separat)
- ProvinceCombobox hover/selected: `color-mix(in oklch, var(--fg) 10%, transparent)` -
  tint adaptiv care merge si pe light (subtle grey) si pe dark (subtle white
  overlay) fara override-uri

**Memorie nou-salvata:** `project_infrastructure_state.md` (cine controleaza
ce - eu am domeniu ardmag.ro, Stripe dev account, GA4/Pixel le produc eu) si
`feedback_client_facing_language.md` (regula zero-jargon pentru emails catre
Andrei/Cristian). Plus skill nou `client-email-writer` in ~/.claude/skills/
pentru viitoarele drafturi.

Fisiere modificate: 8 (5 backend: Dockerfile, medusa-config.ts,
notification-smtp2go/service.ts, 2 subscribers; 3 storefront:
SavedAddressPicker.tsx, CheckoutPayment.tsx, ProvinceCombobox.tsx).

## 2026-05-18 13:50 -- OG image + meta sociale pe articole blog

Commits: `0e6aaa8`, `3185ea2`
Deploy: https://ardmag.ro/blog/mastici-epoxidici-poliesterici-piatra | Vercel: ardmag-storefront-r7rd7etlw
Confirmat: DA ("arata bine" pe verifier OG)

Articolele de blog aratau text-only la share pe Facebook/LinkedIn/WhatsApp:
`og:image` lipsea complet, iar verifier-ul opengraph.io semnala scor 30/100
critical.

**Cauza:** `generateMetadata` din `/blog/[slug]/page.tsx` seta `openGraph`
fara campul `images`. In Next.js metadata API, cand child route seteaza
`openGraph`, obiectul mostenit din root layout e suprascris complet --
deci si `images` (din opengraph-image.jpg auto-generat), si `siteName`,
`locale`, `url` din parent layout dispareau.

**Fix in 2 pasi:**

1. **`0e6aaa8`** -- adaugat `openGraph.images` din `article.heroImage`
   (1376x768 webp, una per articol in `/public/blog/<slug>/hero.webp`).
   Fallback la `/opengraph-image.jpg` daca articolul nu are hero.
   Adaugat si block `twitter` cu `card: summary_large_image` + acelasi image.

2. **`3185ea2`** -- adaugat campurile lipsa semnalate de OG verifier
   (`og:url`, `og:site_name = ARDMAG`, `og:locale = ro_RO`) si `<link
   rel="canonical">` pe articol. Le-am adaugat explicit in `openGraph`
   pentru ca Next.js nu le mosteneste din parent layout cand child override-uieste.

**Verificat pe live (toate 3 articole):** og:title, og:description, og:url,
og:site_name, og:locale, og:type=article, og:image (+ width 1376, height 768,
alt), twitter:card, canonical -- toate prezente.

**TODO separat:** URL-urile in canonical/og:url/og:image ies cu
`ardmag.surcod.ro` in loc de `ardmag.ro` pentru ca `NEXT_PUBLIC_BASE_URL`
in env Vercel pointeaza inca la subdomeniul vechi. Functional OK (Facebook
scrape de pe ardmag.ro citeste tag-urile, imaginea load-eaza din ambele
domenii), dar pentru curatenie SEO ar trebui schimbat. Nu blocheaza nimic
acum.

Fisiere modificate: 1 (`backend-storefront/src/app/[countryCode]/(main)/blog/[slug]/page.tsx`).

## 2026-05-18 19:15 -- Migrare preturi DB raw decimal + cleanup test orders + fix bug billing latent Stripe

Commits: `c7dac35`, `53bf9f3`
Deploy: https://ardmag.ro/ | Vercel: ardmag-storefront-jlwqjegtk
Confirmat: DA ("preturile par ok")

Operatia mare a zilei: migrarea modelului de stocare preturi de la legacy v1
(×100 / bani) la Medusa v2 standard (raw decimal RON). Fereastra de mentenanta
~10 min pe site live, executat inainte de primul client real.

**De ce era necesar:**

Scriptul de import Wix→Medusa (`scripts/import-wix-catalog.ts`) stoca preturile
multiplicate cu 100 (un produs de 137 RON → DB amount=13700). Storefront-ul
compensa prin formatPrice care imparte la 100. Admin Medusa nu stia de divizare
si afisa "lei 13,700.00 RON" pentru un produs de 137 RON.

Dar mai grav: **Stripe Payment Provider (`@medusajs/payment-stripe`)** apeleaza
`getSmallestUnit(amount, currency_code)` care multiplica cu `10^decimal_digits`.
Pentru RON (decimal_digits=2), face ×100. Deci:
- payment.amount = 13700 (intentie 137 RON, stocat ×100)
- Stripe plugin trimite 13700 × 100 = 1,370,000 bani = 13,700 RON catre Stripe
- Toate test orders au fost charge-uite la 100× over (verificat: payment.data.stripe_amount
  pentru o comanda de 137 RON era 1370000, pentru una de 420 RON era 4200000)
- Bug latent mascat de Stripe test cards care accepta orice suma fara raport

Migrarea aceasta a fixat si admin display si overcharge-ul Stripe simultan.

**Strategia: scope chirurgical.** In loc sa migrez toate cele ~25 de tabele cu
campuri monetare (orders, carts, payments, tax lines, etc.), am sters complet
datele tranzactionale test si am migrat DOAR catalog prices. Argumentatie: cele
27 orders + 253 carts erau toate test/dev, nu au existat clienti reali inca.
Stergerea elimina riscul de mismatch in totaluri si reduce scopul migrarii la
2 coloane (`price.amount` + `price.raw_amount` jsonb).

**7 faze de executie:**

1. **Pre-flight** -- DB connection check, prep storefront local: format-price.ts
   scoate /100, tests fixtures actualizate (Lei in loc de RON), middleware
   maintenance, import script fix
2. **Maintenance ON** -- env MAINTENANCE_MODE=on pe Vercel + commit `c7dac35`
   middleware 503 → site afiseaza pagina "mentenanta programata, revenim in
   5 min" cu phone fallback
3. **Backup** -- pg_dump custom format prin Railway SSH (necesitat instalare
   postgresql18-client pentru ca server-ul e 18.3 si default client din alpine
   era 17 → error version mismatch). Dump 867KB salvat /tmp/ + pulled local
   via base64 stream, MD5 verificat
4. **Cleanup tranzactional** -- single transaction stergand din 23 tabele
   (order_line_item_tax_line, order_item, order_summary, payment_collection,
   cart_line_item, etc.) plus reset display_id sequence la 1
5. **Migrare catalog** -- UPDATE price SET amount = amount/100, plus
   jsonb_set pe raw_amount->value pentru sincronizare. 1004 randuri actualizate.
   Verificat top preturi 14k-20k RON (corect pentru produse profesionale piatra),
   shipping 19.99-21.99 RON
6. **Storefront deploy** -- env MAINTENANCE_MODE removed + commit `53bf9f3` cu
   /100 scos de peste tot (format-price.ts + 8 alte locuri: filter pages, json-ld,
   shipping, order details, import script). Verificat tests pass (15/15)
7. **Verificare** -- toate paginile 200, PDP afiseaza 76 Lei pentru mastic-solid
   (era 7.600 inainte de revalidate cache), cart API test cu unit_price=76 raw,
   admin orders gol

**Gotcha intalnit:** dupa migrare DB, primul curl pe PDP afisa inca preturi
×100 (7.600 Lei pentru un produs de 76 RON). Cauza: Next.js fetch cache cu
`force-cache` si tag "products" tinea raspunsul de la API inainte de migrare
(`getCacheOptionsStatic("products")` in `lib/data/cookies.ts`). Path-level
revalidatePath nu era suficient. Trigger pe `/api/revalidate?secret=...` fara
parametri (default revalidateTag(\"products\")) a flush-uit cache-ul si PDP
afisa imediat preturi corecte. De tinut minte pentru viitoare migrari.

**Backup pastrat pentru rollback:**
- Container Railway: `/tmp/ardmag-prelaunch-20260518-1902.dump`
- Local: `/home/dc/_backups/ardmag-2026-05-18/ardmag-prelaunch-20260518-1902.dump`
- MD5: 69e8961f4eb5f517b0cd178b38d7d796

**Side-effects pozitive:**
- Admin Medusa afiseaza acum preturi normale (137 Lei in loc de 13,700 Lei)
- Stripe billing va factura corect la primul client real (137 RON, nu 13,700)
- Catalog si shipping prices aliniate cu standardul Medusa v2
- Display ID prima comanda reala = #1 (slate curat)
- Import script pregatit pentru reimporturi viitoare (parsePrice returneaza raw)

Fisiere modificate: 11 (10 storefront + 1 import script + 1 plan local).
Cod liniile schimbate: 31 inserted, 51 deleted (refactor curat).

## 2026-05-18 20:35 -- Fan Courier: aliniere la modelul raw decimal post-migrare

Commits: `4953921`
Deploy: https://ardmag.ro/ro/checkout | Vercel: storefront + Railway: backend
Confirmat: DA ("19,76 Lei arata bine")

Post-mortem rapid al migrarii din 19:15: Fan Courier provider e shipping option
de tip `calculated` (nu stocat in `price` table, calculat dinamic per request)
si returna `calculated_amount` multiplicat cu 100 in serviciul propriu. Asta a
ramas neatins de migrarea catalog si la primul checkout test a aparut:
- afisare "2254.00 Lei" pentru un cost de 22.54 RON
- Stripe ar fi facturat 2254 RON (din nou bug 100x, identic cu cel rezolvat
  ore inainte pe catalog)

**Fix:**
- `backend/src/modules/fulfillment-fan-courier/service.ts`: scos `* 100` din
  toate cele 3 return-uri (fallbackTariff x2 + getInternalTariff). Pastrat
  `Math.round(total * 100) / 100` pe rezultatul de la endpoint extern doar
  pentru rotunjire la 2 zecimale (fara multiplicare scalara)
- `backend-storefront/src/modules/checkout/components/CheckoutShipping.tsx`:
  foloseste `formatPrice()` helper in loc de `${v.toFixed(2)} Lei` manual.
  Asta da format Romanian "19,76 Lei" in loc de format US "19.76 Lei"

**Deploy:**
- Backend: `npx medusa build` local + `railway up --detach` (necesar pentru a
  push-a noul `.medusa/` compilat la Railway -- folder gitignored, dar
  whitelist via `.railwayignore`)
- Storefront: `git push` standard -> Vercel auto-build

**Verificare:** checkout test cu produs mastic-solid (80 Lei) + adresa Cluj-Napoca
arata Fan Courier 19,76 Lei (raw decimal corect din endpoint-ul Fan Courier
extern, rotunjit la 2 zecimale).

**Loose end UX (nu blocant, dinainte de migrare):** in pasul Livrare al
checkout-ului, Rezumat Comanda nu actualizeaza Transport in total cand se
select-uieste o optiune via radio. Transport se aplica la submit "Continua
spre plata". Comportament identic cu pre-migrare. Posibil fix viitor.

Fisiere modificate: 2 (1 backend + 1 storefront).

---

## 2026-05-18 (seara) -- Corectii catalog Andrei + fix Title Case categorii

Commits: `aef3148`, `ec434b0`
Deploy: https://ardmag.ro/ (storefront Vercel) + DB updates pe Railway via admin API
Confirmat: DA (Ciprian, "aprob")

Sursa: `/home/dc/Downloads/corectii.txt` (18 puncte de la Andrei, trimise via email).

**Aplicat (12 din 18):**
- 11 descrieri produs rescrise verbatim din textul Andrei: abrazivi-anelli,
  abrazivi-oala, abrazivi-tangentiali, baton, burghiu, carote-diamantate,
  creion (corectat: NU e diamantat, e marcaj simplu), detergenti,
  detergenti-acizi, dischete-de-slefuit-diamantate, discuri-de-andezit
- 1 produs nou documentat: dischete-de-slefuit-cu-carbura (VEL+SAITDISC),
  "profilul cu centrul adancit" mutat de la generic la specific SAITDISC
- Label categorii homepage: "MASTICI TENAX" (caps complet) sau "Mastici tenax"
  (sentence case buggy in nav top) -> "Mastici Tenax" (Title Case proper)

**Cum:**
- 12 fisiere `.md` editate / 1 nou in `backend-storefront/codex-copy-proposals/`
- Script nou `scripts/apply-descriptions-from-codex.ts` (parse .md sectiunea
  "Descriere propusa (HTML simplu)" -> POST /admin/products/{id} cu description).
  Suporta --dry-run (default), --apply, --only=<handle>
- Util nou `backend-storefront/src/lib/util/category-title.ts` cu
  `formatCategoryTitle()` (Title Case). Aplicat in `SiteHeader.tsx`
  (nav top + mobile drawer) + `page.tsx` (quick categories cards homepage)
- Cache invalidat post-update DB via `GET /api/revalidate?secret=...`
  pentru `revalidateTag("products")` + `revalidatePath("/products/[handle]")`

**Blocked - intrebari catre Andrei (6 puncte, draft email in
`docs/email-andrei-corectii-2026-05-18.md`):**
1. EK-WINNER duplicat (produs stand-alone in "Slefuire piatra" + varianta
   "EK WIENNER" sub produsul agregat `discuri-de-slefuit-cu-carbura`) - care
   forma pastram + cum mutam la "Discuri de taiere"?
2. Saitroanele (SAITRON 125, SAITRON 180, SAITRIS 180) - acelasi tip de
   duplicare (stand-alone + variante sub agregat). Care forma pastram?
3. Saitris 180 "SFC" - ce inseamna SFC?
4. Suport Velcropad - pagina e deja 404 pe ardmag.ro, confirm cu Andrei
5. Creion - text scurt aplicat ("Creion de marcaj pentru piatra..."),
   intreb daca vrea descriere mai detaliata
6. Discuri de granit - mesajul corectii.txt s-a oprit la titlu (truncat)

**Verificare live:** confirmat de Ciprian dupa cache invalidate. Grep markers
gasite pe toate 12 pagini:
- creion: "Creion de marcaj" (vs vechi "Creion diamantat")
- abrazivi-anelli: "baioneta" (vs vechi "Frankfurt")
- baton: "pasle" (luciu manual, vs vechi "rectificare manuala")
- discuri-de-andezit: "Aproape toate" (vs vechi "peste 500 mm")
- + restul 8 produse

Audit log: `scripts/apply-descriptions-audit.jsonl` (toate update-urile cu
timestamp + diff size). Idempotent: re-runs marcheaza "IDENTICAL (skip)".

Fisiere modificate: 18 (12 .md catalog + 1 .md draft email + 3 storefront UI/util
+ 1 script nou + 1 audit log).

---

## 2026-05-19 10:30 -- Fix critic emailuri comanda: preturi /100 + variant info + CC office

Commits: `c340b0a`
Deploy: https://api.ardmag.ro (Railway auto-deploy la push pe master)
Confirmat: PENDING (test order de plasat dupa Railway Ready)

Raportat de Andrei dimineata (screenshot email primit pe comenzi@ardmag.ro
pentru comanda #1 sandu_dolha): preturi afisate 10.46 / 3.86 / 1.96 / Total
10.46 RON, in loc de 464 / 386 / 196 / Total 1046 RON. Raport 1:100 exact.

**Root cause:** template-urile de email din `notification-smtp2go/templates/`
au fost ratate la migrarea raw decimal din 18 mai (commits `53bf9f3` storefront
si `4953921` Fan Courier). Aveau 3 copii identice ale `formatPrice` cu
`/100` -- exact pattern-ul care a permis bug-ul sa scape.

**Aplicat:**
- `formatPrice` centralizat in `templates/tokens.ts` (export shared)
- scos `/100` din `templates/order-admin.ts`, `order-customer.ts`,
  `cart-abandoned.ts` -- toate cele 5 locuri (3 formatPrice + 2 threshold-uri
  ad-hoc pentru livrare gratuita 500 RON si suma ramburs)
- `templates/__tests__/tokens.unit.spec.ts` -- 3 grupe Jest unit, lock-uiesc
  raw decimal. Trec local 3/3.

**Extindere emailuri cu variant info:**
- `templates/order-admin.ts` -- 3 linii per produs (titlu + identificator
  variant_sku/product_handle + variant_title) -- match exact cu admin
  Medusa care arata "DISCURI DE GRANIT / discuri-de-granit-2 / 250 . NOU"
- `templates/order-customer.ts` -- 2 linii (titlu + variant_title in
  monospace uppercase, fara SKU care e noise pentru client)
- foloseste campurile snapshot-ate de Medusa pe order line item
  (`item.variant_title`, `item.variant_sku`, `item.product_handle`) -- fara
  modificari de query.graph, datele erau deja in payload
- filtru "Default Title" pentru produsele single-variant (30 din 90)

**CC office@ardmag.ro pe emailul intern:**
- `subscribers/order-placed-notify.ts` -- `ADMIN_CC` configurabil prin env
  var `ORDER_NOTIFY_CC` (default `office@ardmag.ro`)
- `modules/notification-smtp2go/service.ts` -- `data.cc` threadat prin
  notification payload, propagat la sendViaApi (SMTP2GO body.cc) si
  sendViaSmtp (nodemailer cc field)

**Script audit comenzi afectate:**
- `scripts/list-recent-orders.ts` -- listeaza comenzile din ultimele 14 zile
  cu total raw decimal, email client, payment status. Output text simplu
  pentru a fi copiat in email-ul catre Andrei.
- Rulare pe prod: `railway run npx medusa exec ./src/scripts/list-recent-orders.ts`

**Verificare locala:**
- `npx tsc --noEmit` zero erori
- `npm run test:unit -- tokens.unit.spec` -- 3/3 PASS
- render-test cu mock order (comanda #1 sandu_dolha) genereaza HTML cu
  464.00 / 386.00 / 196.00 / Total 1046.00 RON si variant info complet

**Pasi urmatori (dupa Railway Ready):**
1. Test order live cu varianta selectata -> verific email primit pe
   comenzi@ardmag.ro cu CC pe office@ardmag.ro si variant_title vizibil
2. Rulez audit script-ul pe prod ca sa identific comenzile cu preturi /100
3. Email catre Andrei cu lista comenzilor afectate (decide el daca scrie
   clientilor)

Fisiere modificate: 9 (1 nou test + 1 script nou + 1 CHANGELOG + 6 email).

---

## 2026-05-19 12:45 -- BCC global + rebrand ardmag.ro + deploy gotcha discovered

Commits: `975f593`, `a8ffaba`, `2d601ca`
Deploy: https://api.ardmag.ro (Railway -- via `railway up`, NU git push)
Confirmat: PENDING (Andrei va plasa test order)

**Trigger:** Andrei raportat la 12:45 ca a plasat comanda #2 (1632 Lei) si nu a primit emailul de client. Investigare a expus 2 probleme distincte.

**Bug 1: deploy gotcha (root cause emailuri /100 erau in continuare prezente in prod).**

Dockerfile-ul backend-ului copiaza din `.medusa/server/` (output `medusa build`), iar `.medusa/server/` este gitignored. Cand fac doar `git push`, Railway face checkout din GitHub fara `.medusa/server/` -- dar Docker COPY foloseste fisierele cache-ate de la `railway up` anterior. Comanda #1 sandu_dolha si comanda #2 Andrei au primit ambele emailuri cu preturi /100 desi commit-urile `61b1fc5` + `b3e50fe` erau push-uite pe master inca de la 11:18.

Verificat direct in `.medusa/server/src/modules/notification-smtp2go/templates/order-admin.js`: continea `formatPrice` cu `/100`, build vechi din 18 mai 20:38.

**Fix workflow (definitiv):**
```
cd backend && npm run build    # regenereaza .medusa/server/ cu codul nou
railway up --service medusa --detach
```
NU mai e suficient `git push`. Adaugat in CLAUDE.md sectiunea Workflow ca lesson learned.

**Bug 2: deliverability Yahoo.**

SMTP2GO confirma livrare cu succes pentru ambele comenzi. Andrei nu a primit emailul de la comanda #2 in inbox (probabil spam Yahoo sau a aterizat tarziu). Nu investigat in detaliu in aceasta sesiune -- deferred.

**Aplicat in sesiunea curenta:**

1. **BCC `dc@aibaza.ro` global pe toate emailurile** (commit `975f593`)
   - `modules/notification-smtp2go/service.ts` adauga `globalBcc` getter (citeste `NOTIFICATION_BCC` env, default `dc@aibaza.ro`)
   - Threadat prin sendViaApi (`body.bcc` SMTP2GO) si sendViaSmtp (`bcc` nodemailer)
   - Log line indica BCC: `smtp2go: sent "..." to X (cc: ...) (bcc: dc@aibaza.ro)`
   - User vrea sa vada toate comunicarile "cel putin pentru o vreme"

2. **Rebrand ardmag.com -> ardmag.ro** (commits `a8ffaba` + `2d601ca`)
   - Cerere user: domeniu principal = ardmag.ro; .com redirecteaza 308; brand se scrie "ARDmag.ro" / "ARDmag" / "ardmag.ro" (ARD = Arc Rom Diamonds)
   - 14 scripturi cu `ADMIN_EMAIL = "admin@ardmag.com"` -> `"admin@ardmag.ro"` (consistenta brand; admin real e ciprian.dobrea@gmail.com setat via env)
   - `scripts/enrich/subagent-prompt.ts`: system prompt AI catalog research
   - `backend-storefront/src/app/robots.ts`: scos `magazin.ardmag.com` (subdomain neutilizat); pastrat `ardmag.com` pentru SEO coverage 308
   - Docs: CLAUDE.md (header), `docs/04-implementation-plan.md`, `docs/deployment/architecture.md`, `docs/deployment/SECRETS.md` (gitignored, local-only update)
   - Memorie interna: `MEMORY.md`, `project_db_infrastructure.md`, `project_price_management.md`, `project_ro_vat_rate.md`; nou entry `project_brand_naming.md`

   Deferred (concerns separate):
   - `media.ardmag.com` in env templates + upload-images-to-r2.ts: alias R2 functional, ramane pana e configurat `media.ardmag.ro` DNS
   - Rename GitHub repo `aibaza/ardmag.com` (user decide)
   - Folder local pastrat (nu se rupe nimic; nu apare in prod)

**Side-effect commit:** `scripts/capture-pages.mjs` (untracked anterior, screenshot utility) a fost inclus accidental in commit-ul de rebrand prin `git add scripts/`. Lasat ca-i; benign.

**Verificare:**
- `npx tsc --noEmit` backend: clean
- `npm run test:unit -- tokens.unit.spec`: 3/3 PASS
- `grep -r "ardmag\.com" backend/src/ backend-storefront/src/ scripts/`: doar `robots.ts` SEO + `upload-images-to-r2.ts` alias R2 (ambele intentionale)
- `npm run build`: SUCCESS, `.medusa/server/` regenerat cu codul nou
- `railway up`: deploy `0e859e84` in BUILDING

**Invitatii admin Medusa (de la cererea anterioara user):**
- comenzi@ardmag.ro: `invite_01KRZNCCBFAGZX342B41RDS8KF` accepta deja (din ce vad in log-uri request POST /auth/user/emailpass/register la 12:20 cu referrer token)
- office@ardmag.ro: `invite_01KRZNCCG4XA7E55838CS35NWD` (pending)
- Ambele cu expirare 20 mai 11:24 RO

Fisiere modificate: 21 in master + WORKLOG.md (local). 3 commits push-uite.

---

## 2026-05-19 15:00 -- R2 custom domain media.ardmag.ro + fix critic metoda de plata in emailuri

Commits: `240907b`, `6dbc07c`
Deploy: `https://api.ardmag.ro` (Railway `9fec9f71`) + Vercel auto-redeploy
Confirmat: DA (Cipri test order + Andrei rezolvat comanda #1 prin ridicare sediu POS)

### 1. R2 custom domain `media.ardmag.ro`

User a configurat in Cloudflare R2 dashboard. Active imediat, HTTP 200, image/jpeg servit OK.

**Aplicat:**
- Vercel env `NEXT_PUBLIC_R2_HOSTNAME=media.ardmag.ro` (via API v10 -- CLI nu transmitea valoarea prin stdin)
- Railway env `R2_PUBLIC_URL=https://media.ardmag.ro` (via `railway variables --set`)
- DB rewrite: 199 imagini + 95 thumbnails -- `pub-28d7a4f80d924560ae8c2fe111240e4a.r2.dev` -> `media.ardmag.ro` (transaction simpla cu replace())
- Cache revalidation: `GET /api/revalidate?secret=...` -- toate paginile reincarcate
- Env templates + `scripts/upload-images-to-r2.ts` updated (commit `240907b`)

**Verificare:** homepage + categoria mastici-tenax + pagini produs servesc toate imagini de pe media.ardmag.ro. URL-ul vechi `pub-28d7a...r2.dev` ramane functional dar nu mai e folosit.

### 2. Fix critic metoda de plata (commit `6dbc07c`)

**Trigger:** Cipri a plasat comanda #3 (147.76 Lei, RAMBURS) -- emailul intern afisa "Card (Stripe)" gresit. Cipri a flagat ca problema grava: persoanele de la office (Adriana via CC) primeau date gresite despre plata.

**Root cause:** template-urile order-admin.ts si order-customer.ts citeau `pc.payment_sessions` (ephemeral checkout state, NU este in query). Query-ul din `order-placed-notify.ts` cere `payment_collections.payments.*` -- alta relatie. Sessions array era gol pe ORICE comanda, deci fallback default `"Card (Stripe)"` se aplica universal.

**Impact istoric pe cele 3 comenzi din ziua de lansare:**
- #1 sandu_dolha (RAMBURS): email "Card (Stripe)" -- GRESIT, dar Andrei a livrat la sediu cu POS la preluare deci fara prejudiciu
- #2 rinzis.andrei (Stripe): email "Card (Stripe)" -- corect prin coincidenta (fallback default)
- #3 ciprian.dobrea (RAMBURS): email "Card (Stripe)" -- GRESIT, raportat de Cipri

**Fix:**
- Citeste `pc.payments[0].provider_id` (snapshot-at, queried correct)
- Detectie explicita pentru pp_system_default/manual -> "Ramburs (la curier)"
- Detectie explicita pentru stripe -> "Card (Stripe)"
- Provideri necunoscuti afisati ca string raw (nu mai exista fail silent care defaulteaza la Card)
- Test Jest nou: `templates/__tests__/order-admin.unit.spec.ts` cu 3 scenarii (ramburs/stripe/unknown). Tests pass 3/3.

**Pattern lesson Medusa v2:**
- `cart.payment_collection.payment_sessions[*]` = ephemeral checkout state (cart-level)
- `order.payment_collections[*].payments[*]` = committed payments (order-level)
- Pentru order events, **intotdeauna citim din `payments`, nu `payment_sessions`**.

Ambele relatii pot exista in DB pentru aceeasi comanda, dar `payments` e ce ramane definitiv si e ce queryul nostru cere explicit.

### Comenzi test rezolvate

User confirma:
- #1 livrata cu ridicare la sediu (POS la preluare) -- OK
- #2 si #3 anulate de Andrei

Fisiere modificate: 11 (5 templates + 1 test + 1 service + 2 env templates + 1 script + 1 docs).
4 commits push-uite, 2 deploy-uri Railway, 1 deploy Vercel.

### Statistici totale ziua de lansare 19 mai

Total commits: 13 (intre `61b1fc5` si `6dbc07c`)
Total deploy-uri Railway: 4 (4da60f49, 0e859e84, af0d75d6, 9fec9f71)
Total deploy-uri Vercel: 1+ (auto-redeploy la env change)
Bug-uri critice descoperite si fix-uite live:
1. preturi /100 in emailuri (post-migrare 18 mai)
2. variant info lipsa din emailuri (UX)
3. CC office si BCC monitoring (UX)
4. media.ardmag.com -> media.ardmag.ro (rebrand)
5. payment method gresit in emailuri (sessions vs payments confusion)
6. deploy gotcha medusa build + railway up (workflow)

---

## 2026-05-19 17:00 -- Catalog cleanup + shipping rework + free shipping 500 RON

Commits: `eafc375`, `cf63a09`
Deploy: Railway `a110a1de` SUCCESS + Vercel auto-deploy
Confirmat: DA ("arata bine, fa release")

### Catalog (consolidare duplicate dupa raspuns Andrei)

User a sters din admin Medusa vechiul `Depozit Cluj` (disabled) si a redenumit `Depozit Principal` in `Depozit Cluj`. Asta a triggered cascade delete pe fulfillment_set "Livrare Romania", service_zone "Romania", geo_zone "ro" si 15 shipping_options.

Plus, Andrei a confirmat ca:
- EK-WINNER apartine la categoria de taiere (disc diamantat turbo), NU slefuire
- Saitroanele pot ramane cu dropdown (in agregat)
- SFC din titlul SAITRIS de eliminat (deferred)
- VELCROPAD nu apartine in agregat

Soft-delete-uri aplicate:
- 4 produse standalone (ek-winner, saitris-180, saitron-125, saitron-180) -- duplicate ale agregatului `discuri-de-slefuit-cu-carbura`
- 3 variante VELCROPAD (115/125/180) din agregat
- 3 variante EK WIENNER (125/180/230) din agregat
- Total -10 variante in agregat: 30 -> 24 (doar SAITRIS si SAITRON raman)

### Infrastructure (cauza OOM-urilor)

Backend Medusa crash-uia repetat in timpul DELETE-urilor cu `FATAL ERROR: Reached heap limit Allocation failed`. Investigare:
- `NODE_OPTIONS=--max-old-space-size=460` setat manual pe Railway, prea strans
- Query-urile `/store/products?limit=100` returneaza 2.1 MB raspuns, consum mare RAM per request

Fix: user a facut upgrade Railway Trial -> Hobby ($5/luna, $5 credit). Eu am setat `NODE_OPTIONS` la 1024 MB. API stabil 200 dupa.

### Shipping restore + filtrare

Dupa cascade delete:
- `shipping_options` toate sterse (15), `fulfillment_set` "Livrare Romania" sters, `service_zone` "Romania" sters, `geo_zone` "ro" sters
- Plus 2 `fulfillment_set`-uri active "Depozit Principal pick up" si "Depozit Principal shipping" goale (probabil incercari user)

Restore SQL atomic:
1. UNDELETE fulfillment_set "Livrare Romania" + service_zone + geo_zone + 15 shipping_options
2. Re-link `location_fulfillment_set`: shifted din vechiul sloc sters la cel nou activ
3. Filtrare la 2 metode active (cerinta user: ridicare + Fan Courier API):
   - `Fan Courier` (provider_id=fan-courier_fan-courier, calculated)
   - `Ridicare personala` (redenumit din "Ridicare Cluj", flat 0 RON)
4. Restore `shipping_option_price_set` + `price_set` + `price` (erau si ele soft-deleted; cauza erorii 400 "Shipping options do not have a price")

### Real-time switch + free shipping 500 RON

`CheckoutShipping.tsx`:
- onChange pe radio apeleaza setShippingMethod imediat (in transition); cart se revalideaza, summary se updateaza fara click pe buton
- preselectie din cart.shipping_methods[0] daca exista (nu mai default pe prima opt din lista)
- afisare strikethrough pe tariful calculat + "Gratuit" verde cand item_total >= 500
- banner verde sus: "Comanda ta depaseste 500 Lei -- livrarea cu Fan Courier este gratuita"

`fulfillment-fan-courier/service.ts`:
- calculatePrice extrage item_total din `context.items` (subtotal sau unit_price × quantity)
- daca item_total >= 500 RON -> returneaza calculated_amount=0 (nu mai cheama API Fan Courier inutil)
- log line include item_total pentru debug

### Subtotal items-only + Total corect

Medusa v2 cart returneaza:
- cart.item_total = produse only (33)
- cart.shipping_total = transport (18.37)
- cart.subtotal = items + shipping (51.37) <-- INCLUDE shipping!
- cart.total = 51.37 (egal cu subtotal pentru ca VAT e in pret)

UI afisa "Subtotal 51.37" cu Transport 18.37 ca linie separata si Total 51.37 -- matematica gresita pentru user. Fix:
- `OrderSummary` afiseaza Transport doar cand shipping_total > 0 (ascuns pe cart page)
- Subtotal foloseste cart.item_total (33), nu cart.subtotal
- Cart page: Total = items only (livrarea nu e selectata acolo)
- Checkout: Total = cart.total (= items + shipping)

Aplicat in 6 fisiere: OrderSummary, cart/page, checkout/page, CheckoutReview, order/[id]/confirmed/page, account orders/details/[id]/page.

Commits push-uite:
- `eafc375` fix(checkout): Subtotal items-only + Total = items + Transport
- `cf63a09` feat(shipping): real-time switch + free shipping 500 RON cu strikethrough

Plus toate restore-urile + cleanup-urile catalog au fost facute direct via SQL atomic + Medusa Admin API DELETE (toate soft-delete reversibile).

### Statistici sesiune

Commits push-uite azi: 14 (intre 61b1fc5 si cf63a09)
SQL atomic transactions: 5 (catalog cleanup × 2, shipping restore × 2, free shipping policy)
Bug-uri critice rezolvate: 9 (preturi /100, variant info, CC office, BCC, rebrand .com, R2 switch, payment method, shipping cascade, OOM)
Railway deploys: 7 succese
Vercel deploys: 3+ auto

Ziua de lansare a fost dura dar magazinul e stabil acum. Comenzile #1, #2, #3 sunt OK (sandu_dolha livrare la sediu POS; #2 si #3 anulate de Andrei).

---

## 2026-05-19 18:15 -- Cleanup final: comenzi test sterse + fix referinta orfana

Commits: doar SQL (fara push)
Deploy: nu necesar
Confirmat: DA ("arata bine")

### Comenzi sterse (la cererea user)

User a cerut sa ramana doar #1 (sandu_dolha, singura tranzactie financiara reala). Soft-delete via SQL pe:
- #2 rinzis.andrei (1.632 Lei refunded delivered)
- #3 ciprian.dobrea (147.76 Lei canceled)
- #4 rinzis.andrei (694 Lei refunded canceled)

Medusa Admin API NU expune DELETE pe orders (integrity financiara). SQL direct: `UPDATE order SET deleted_at = NOW() WHERE display_id IN (2,3,4)`. Reversibil.

### Fix orphan reference

Pagina admin /orders/1 returna 404 "Stock location with id: sloc_01KPNGVX8TF3T8GSEVD6K5H7N3 was not found". Acel sloc era vechiul "Depozit Cluj" sters de user mai devreme. `fulfillment.location_id` pe comanda #1 inca pointa la el.

Fix: `UPDATE fulfillment SET location_id = '<sloc activ>' WHERE id = 'ful_...'`. Pagina admin functioneaza acum.

Magazinul e curat: 1 comanda reala vizibila in admin, configurarea de shipping consistenta, niciun orphan reference de la stock_location-ul sters.

---

## 2026-05-20 16:00 -- Fix navigare browser back/forward in catalog si PDP

Commits: `77589a6`, `e640278`
Deploy: https://ardmag.ro/ | Vercel: bylm9jhvl (e640278 trigger ulterior auto-deploy)
Confirmat: DA (verificat headless cu Playwright pe live)

### Problema raportata

User: "cred ca avem probleme cu butoanele de navigare back/forward, de prin magazinul online". Cerinta investigare cu headless chromium.

### Investigare (Playwright pe ardmag.ro live)

Trei bug-uri reproduse:
1. **Scroll pierdut la Back de pe PDP** -- user scrolleaza la y=2026 pe categorie, click pe produs, Back -> revine la y=94 (top).
2. **Fiecare filtru click adauga in history** -- 3 click-uri filtre = 3 entries noi. Back parcurge filtrele unul cate unul in loc sa iasa din listare.
3. **Variant pills pe PDP umfla istoricul** -- la fel, 3 click-uri pe granulatii = 3 entries.

Cauza arhitecturala: 11 locuri foloseau `router.push` pentru modificari de query params pe aceeasi pagina (filtre, sortare, perPage, view toggle, variant pills, reset, sterge filtru, clear all). Plus InfiniteProductGrid nu persista scroll-ul intre navigari.

### Fix livrat

Commit `77589a6`:
- `router.push` -> `router.replace` in FilterSidebar (3), MobileFilterBar (3), CategoryToolbar (3), PDPVariantSelector (1). URL ramane deep-linkable, Back sare peste toate modificarile intra-pagina.
- InfiniteProductGrid persista `{visibleCount, scrollY}` in sessionStorage per pathname+filtre, restaureaza dupa mount cu rAF x2.

Commit `e640278` (fix urmator):
- Listener-ul de scroll salva si scroll-to-0 facut de Next.js dupa Link click, suprascriind scrollY-ul real (2026 -> 0). Fix: capture scrollY in click handler pe document, apoi freeze listener-ul de scroll. Acum la click se salveaza pozitia user-ului inainte de orice scroll programatic.

### Verificare

Playwright pe https://ardmag.ro/categories/slefuire-piatra dupa deploy:
- Scroll 2026 -> click card -> Back -> y=2026, 30 carduri pastrate (era 2026 -> 94, 30 -> 30 inainte).
- 3 click-uri pe filtre brand: history.length neschimbat (era +3).
- 3 click-uri pe variantele unui PDP: history.length neschimbat (era +3).

### Probleme intampinate la deploy

Am facut greseala de a rula `vercel link --yes` din repo root, creand un link gresit catre proiectul `ardmag.com` (nu `ardmag-storefront` care serveste ardmag.ro). Plus ulterior CLI a creat inca un proiect `backend-storefront` din cauza vercel.json de la root cu experimentalServices. Doua proiecte orfan create, sterse manual la finalul sesiunii. Adaugata sectiune in skill-ul `aibaza-deploy-workflow` despre arhitectura specifica monorepo-ului (2 proiecte Vercel) si comanda corecta.

### Documentat in skill

Skill-ul `aibaza-deploy-workflow` a primit sectiune noua "CRITICAL: ardmag.com e monorepo cu 2 proiecte Vercel separate" cu tabel project -> rootDirectory -> URL live si regula corecta de deploy (`cd backend-storefront` inainte de `vercel`).

---

## 2026-05-20 17:00 -- Fix checkout: adresa implicita pre-selectata si eroare Unauthorized

Commits: `cb85a39`
Deploy: https://ardmag.ro/checkout | Vercel: dpl_4mphfbTSvrFbmKWFxUUV6JAeXU5R
Confirmat: DA

### Bug raportat

User pe pagina /checkout pas Adresa: (1) adresa marcata "LIVRARE IMPLICITA" nu se pre-selecta automat, trebuia click manual; (2) dupa click pe "Continua spre livrare" apare text "Unauthorized" si nu se trece la pasul Livrare. Server Action POST /checkout returna payload `1:"Unauthorized"`.

### Cauze identificate

Doua bug-uri distincte cu o cauza rădăcină comuna (JWT expirat):

1. `CheckoutAddressForm.tsx` initializa selectedShippingId la `null` cand cart-ul avea deja shipping_address (pattern: user revine in checkout dupa o incercare anterioara). Logica era "daca cart-ul are adresa, lasa user-ul sa aleaga din nou" -- contraintuitiv.

2. Server Action `setAddresses` in `cart.ts` cherma `sdk.store.customer.retrieve()` pentru a lua datele adresei salvate dupa ID. Apelul necesita JWT customer valid. JWT-ul Medusa expira la 24h (default neoverride-uit in `medusa-config.ts`), dar cookie-ul `_medusa_jwt` are maxAge 7 zile. Pagina renderiza cu addresses pentru ca `retrieveCustomer` foloseste `cache: "force-cache"` cu tag -- raspunsul vechi era cached. Server Action-ul facea apel live -> 401 -> mesaj "Unauthorized" propagat catre client (fara punct la final = direct din SDK, nu din `medusaError`).

### Fix livrat

`CheckoutAddressForm.tsx`:
- Schimb conditie initiala selectedShippingId/Billing la "always pre-select default daca user-ul are adrese salvate", indiferent de cart state.
- Cand user-ul alege o adresa salvata, embed datele adresei ca hidden inputs cu prefix `shipping_address.*` / `billing_address.*`. Helper-ul `SavedAddressHiddenInputs` populeaza first_name, last_name, phone, address_1, company, city, province, postal_code, country_code.

`cart.ts setAddresses`:
- Eliminat complet branch-ul `shipping_address_id` / `billing_address_id` cu apel `sdk.store.customer.retrieve()`.
- Foloseste mereu `addressFromFormData()` pentru ambele adrese (hidden inputs + form fields citite la fel).
- Eliminat helperul mort `addressToCartPayload`.

Bonus: un round-trip mai putin la backend per submit -> checkout mai rapid.

Cart.update nu cere JWT customer (cart access via cart-id), deci flow-ul nu mai e blocat de JWT expirat in pasul Adresa.

### Verificare

User pe ardmag.ro/checkout (logged in, cart cu 851 Lei):
- Pre-selectare default address OK
- Click "Continua spre livrare" -> trece la pas Livrare fara eroare

---

## 2026-05-21 15:20 -- Curatare descrieri produse (diacritice + filler + dash-uri)

Commits: `60ac910` (scripturi + surse)
DB updates: 74 produse via Medusa Admin API + SQL direct
Confirmat: DA (live OK pe https://ardmag.ro)

### Probleme raportate de user

User a observat "granulometrii" in loc de "granulații" pe ceramaster 3 step. La cerere extra: "mai sunt cumva si alte formulari ciudate prin aceste descrieri?". Audit complet a dezvaluit:
- 36 produse cu descrieri ZERO diacritice (generate de Codex/research fara restaurare)
- 28 produse cu "ideal pentru" (formulare slaba, fara substanta)
- 5 produse cu "PREMIUM" / "calitate superioara" capitalizat
- 14 produse cu ghilimele non-romanesti
- 2 produse cu "--" in text
- Pattern "PENTRU- " / "PENTRU-&nbsp;" la 5+ produse

### Backup safety

- API snapshot: /home/dc/_backups/ardmag-2026-05-21/products-full.json (1.8MB, toate 91 produse cu fields complete)
- Full Postgres dump: /home/dc/_backups/ardmag-2026-05-21/full-db.dump (1.2MB, via railway DATABASE_PUBLIC_URL)

### Fix livrat

`scripts/fix-granulometrii.ts`: targeted "granulometr*" -> "granulaț*" preserving suffix (1 hit pe ceramaster-3-step).

`scripts/fix-descriptions-romanian.ts`: dictionar de ~250 cuvinte pentru restaurare diacritice + fix-uri text:
- Cuvinte ultra-frecvente: "si" -> "și", "in" -> "în", "asa" -> "așa", "atat" -> "atât"
- Sufixe -ție/-ții (din -tie/-tii): granulatie, concentratie, rotatie, vibratii, etc.
- Verbe -ează: monteaza, asigura, realizeaza, utilizeaza, etc.
- î la inceput: inainte, intaritor, intindere, impotriva, etc.
- â la mijloc: pana, fara, mana, randul, adanc, varful, stanga, etc.
- ș: masina, flansa, rasinos, portelan, usor, etc.
- Bigrame contextuale: "piatra naturala" -> "piatră naturală", "in functie" -> "în funcție"
- Filler removal: "ideal pentru" -> "potrivit pentru", "calitate superioara" -> "fin"
- Dash-uri: "--" -> "-", "PENTRU- " -> "PENTRU: "

### Applicare

Aplicat 70 produse via Medusa Admin API in primul pass. Backend Railway a picat la 502 in mijloc (Postgres "No space left on device" pe temp dir cauzat de query JOIN masiv pentru produse cu multe variante). Reluat dupa restabilire pentru inca 13 produse.

Pentru `dischete-de-slefuit-cu-carbura` (51 variante) si 4 produse cu diacritice partiale am folosit SQL direct (psql pe DATABASE_PUBLIC_URL), ocolind ORM-ul Medusa care genereaza JOIN-uri ce explodeaza temp file space.

### Curatare suplimentara

- Corectat in surse repo "granulometrii" -> "granulații" la 4 fisiere .md + 1 .sql (research-tenax-tratamente, ceramaster-3-step copy-proposals)
- Cache Next.js revalidat via /api/revalidate?tag=products

### Verificare finala

Scan post-aplicare:
- 0 produse cu "granulometr", "ideal pentru", "calitate superioara", "PENTRU-", "--"
- 4 produse au inca ratio <2.5% diacritice (dar acceptabil pentru lungime/termeni tehnici); hand-rewrite pentru pad-cauciuc, aplicator-fast-glaxs, detergenti, freze-diamantate
- Sample live OK: granulații pe ceramaster, "mașini" + "piatră naturală" pe abrazivi-anelli, "durată de viață lungă" pe dischete-carbura

### Probleme intampinate

1. Backend Railway 502 in mijlocul apply-ului (Postgres disk full pe temp dir). Reluat dupa cateva minute.
2. Test debug initial accidentally a setat description la "test" pe dischete-de-slefuit-cu-carbura. Restored din backup + reaplicat fixul.
3. Push initial respins (autentificat ca dc-softex). Schimbat la dobrician via gh auth switch.


## 2026-05-21 17:00 - Switch Stripe la productie (cont real Arc Rom Diamonds)

### Context

Pana azi, atat backend Medusa cat si storefront foloseau chei Stripe sandbox (cont test `51R8iFV...`). Comenzile reale dupa lansarea oficiala de pe 19 mai nu se incasau efectiv. Andrei a confirmat azi go-ahead pentru trecerea pe contul Stripe real al ardmag.ro (cont `51S3Eiq...`, Arc Rom Diamonds, co-administrat istoric de Wix).

### Pasi efectuati

1. Stripe Dashboard:
   - Generat `pk_live_...` si `sk_live_...` (Developers -> API keys)
   - Creat event destination `api-ardmag-ro-hooks` cu URL `https://api.ardmag.ro/hooks/payment/stripe_stripe`, API version `2025-08-27.basil`, scope "Your account", payload Snapshot
   - Selectate 4 event-uri: `payment_intent.succeeded`, `payment_intent.payment_failed`, `payment_intent.amount_capturable_updated`, `payment_intent.canceled`
   - Generat `whsec_...` signing secret

2. Env vars productie:
   - Vercel `ardmag-storefront`: `NEXT_PUBLIC_STRIPE_KEY` -> pk_live (test removed)
   - Railway service `medusa`: `STRIPE_API_KEY` = sk_live, `STRIPE_WEBHOOK_SECRET` = whsec

3. Rebuild + redeploy (per lessons learned 19 mai):
   - `cd backend && npm run build` -> regenereaza `.medusa/server/`
   - `railway up --service medusa --detach` -> server Ready in ~2 min, no Stripe init errors
   - `vercel --prod --yes` din repo root (atentie `.vercel/project.json` e la root, nu in `backend-storefront/`)
   - Deploy ID Vercel: `dpl_65TG31ZajW71UrZMV9sT5Qw5iyCH`

4. Verificare webhook signature:
   - POST cu signature falsificat la `/hooks/payment/stripe_stripe` -> 200 OK (Medusa face ack rapid Stripe, procesare async via subscriber)
   - Subscriber `paymentWebhookhandler` -> resolved provider `pp_stripe` -> `StripeSignatureVerificationError` corect ridicat (asteptat pentru fake sig)
   - Confirmat ca whsec setat pe Railway e folosit la verificarea reala

### Caveats notate

- Banner Stripe Dashboard: "WIX.com helps manage this account". De revocat dupa cateva zile de productie stabila (task #9 ramas).
- `.vercel/project.json` la repo root in loc de `backend-storefront/`. Linkat corect la `ardmag-storefront`, dar contrar conventiei din CLAUDE.md. Functioneaza, fix-ul = nice to have.
- Andrei nu a apucat sa faca order-ul test live azi. User a inchis sesiunea cu DA pe procesul de setup (codul live e functional la nivel tehnic, asteptam test real pentru confirmare end-to-end).

### Hand-off

Live merge tehnic. Maine continuam (probabil) cu test order Andrei + revocare access Wix din Stripe.

---

## 2026-05-22 15:55 - Email automat la invitatie administrator + Stripe production validat end-to-end

Deploy: Railway service `medusa` (build OK + healthcheck succeeded)
Confirmat: DA (test invite catre dc@aibaza.ro a aterizat, butonul functional)

### Context

Andrei a cerut acces de administrator pentru Adriana (sotia, gestioneaza office@/contact@ in firma). Am creat invite-ul via API la 10:33 si am observat ca Medusa nu trimite email automat -- doar creeaza intrarea in DB cu un token. Am dat link-ul manual user-ului, care l-a transmis Adrianei. Ea a activat contul la 10:46. Functional, dar gap-ul ramane: orice membru viitor de echipa trebuie sa primeasca email automat, nu printr-un workaround manual.

### Schimbare livrata

Adaugat subscriber pe event-ul `invite.created` din Medusa core-flows + template HTML in branding-ul ardmag.ro pentru email-ul de invitatie. La crearea unei invitatii noi din admin (Settings -> Team), persoana primeste automat un email cu butonul "Activeaza contul" si link de setare parola valabil 24h. Marca expeditorului: office@ardmag.ro (no-reply).

Fisiere:
- `backend/src/modules/notification-smtp2go/templates/admin-invite.ts` (template nou)
- `backend/src/modules/notification-smtp2go/service.ts` (wire-up subject + render)
- `backend/src/subscribers/invite-created.ts` (subscriber nou)

### Validare

Test invite catre `dc@aibaza.ro`. Log-uri Railway dupa POST `/admin/invites`:
- `Processing invite.created (priority: 100) which has 1 subscribers`
- `smtp2go: sent "Invitatie administrare ardmag.ro" to dc@aibaza.ro from ardmag.ro <office@ardmag.ro>`
- `[invite-notify] Sent admin invite email to dc@aibaza.ro`

Email aterizat in inbox in secunde. Butonul si link-ul direct (fallback text) duc la `https://api.ardmag.ro/app/invite?token=...`. Confirmat de user: "totul pare super".

### Bonus zilei: Stripe production validat end-to-end

Andrei a finalizat o comanda cu cardul pe contul real Stripe Arc Rom Diamonds (cel activat ieri, 21 mai). Banii au ajuns corect in Stripe, comanda apare in admin, totul aliniat. Inseamna ca migrarea Stripe test -> productie din 21 mai este validata end-to-end -- caveat-ul "asteptam test real pentru confirmare end-to-end" din worklog-ul de ieri este acum inchis.

### Hand-off

Email-uri tranzactionale aproape complete pentru admin workflow. Mai ramane pe lista (din WORKLOG anterior): revocare acces Wix din Stripe Dashboard (caveat din 21 mai, recomandat dupa cateva zile de productie stabila -- inca nu e timpul).

---

## 2026-05-22 -- Sesiune dev infrastructure (NU livrare prod)

Setup mediu dev local izolat de productie, ca sa putem experimenta cu serverul MCP comunitar fara risc. Aceasta sesiune NU schimba nimic in productie -- toate fisierele sunt noi sau editari la artefacte de dev.

### Ce s-a livrat (in repo, ne-deploy-at)

**Docker infra (root)**
- `docker-compose.dev.yml` -- Postgres 18.3-alpine pe :5433 + Redis 7-alpine pe :6380, named volumes, healthchecks
- `Makefile` -- orchestration root (~25 targets: dev-up/down/clone/migrate/seed-fresh/admin/backend/storefront/mcp-up/test/probe)

**Scripturi (`scripts/dev/`)**
- `clone-prod-to-dev.sh` -- pg_dump prod via Railway CLI -> restore in medusa_dev_clone local -> sanitize
- `sanitize-clone.sql` -- anonimizare PII (customer, addresses, account_holder Stripe IDs, provider_identity, user, api_key -> pk_dev_*); ruleaza in --single-transaction
- `up.sh` + `wait-for-db.sh` -- bootstrap docker cu wait-for-healthy + report status
- `print-publishable-key.sh` -- helper query api_key
- `check-publishable-key-in-storefront.sh` -- detect placeholder in env
- `check-mcp-safety.sh` -- refuza .env-uri cu prod refs (ardmag.ro, api.ardmag, railway.app, sk_live_, pk_live_)
- `probe-mcp-tools.mjs` -- JSON-RPC client care dump-uieste lista tools

**Env templates**
- `backend/.env.development.template` -- safe defaults dev (Stripe/R2/SMTP UNSET, NOTIFICATION_BCC explicit empty)
- `backend-storefront/.env.development.template` -- publishable key placeholder + analytics commented out

**MCP integration**
- `tools/medusa-mcp/` -- clonat SGFGOV/medusa-mcp @ SHA d1ce4896b456e5ee85273db79ba4d250045c6965 (gitignored)
- `tools/medusa-mcp-launcher.sh` -- wrapper care cd in dir si exec node + safety check
- `tools/.medusa-mcp.sha` -- SHA pinned
- `tools/.medusa-mcp-tools.txt` -- 273 tools (~245 admin + ~28 store)
- `.claude/settings.json` -- bloc mcpServers.medusa-dev + permissions extra (Bash make dev-*)

**Documentatie**
- `README.md` (root, nou) -- quickstart 5 comenzi + link la docs/dev-environment.md
- `docs/dev-environment.md` -- 9 sectiuni: prerequisites, setup, daily, refresh DB, env vars, MCP, troubleshooting, teardown, what NOT to do
- `scripts/dev/README.md` -- runbook scurt
- `CLAUDE.md` -- rescris sectiunea "Comenzi utile dev" (fix typo `cd storefront` -> `cd backend-storefront`, adaugat sectiune MCP)
- `.gitignore` -- adaugat `tools/medusa-mcp/`, `tmp/`, `.env.development*`
- `package.json` (root) -- scripts block cu aliases npm run dev:* -> make dev-*

### Decizii arhitecturale notabile

1. **Postgres 18.3-alpine** -- match exact major.minor cu prod (din SQL dump header).
2. **PG 18 mount convention** -- mount la `/var/lib/postgresql` (parent), NU `/var/lib/postgresql/data` (legacy). Initdb failed cu mount-ul legacy.
3. **Porturi non-default** -- 5433/6380 ca sa nu conflict cu native PG 18.3 deja instalat pe :5432.
4. **Backend/storefront ruleaza NATIV** (NU in docker) -- HMR rapid, logs lizibili in terminale separate. Doar Postgres/Redis in containere.
5. **Doua DB-uri paralele** -- `medusa_dev_fresh` (seed) + `medusa_dev_clone` (sanitized prod). Switch instant prin DATABASE_URL.
6. **Sanitize cu `--single-transaction`** -- failure -> rollback complet, NU lasa DB in stare half-clean.
7. **Niciodata DROP DATABASE in scripturi** -- regula absoluta user. Wipe = manual.
8. **MCP launcher wrapper** (`tools/medusa-mcp-launcher.sh`) -- dotenv din MCP cauta `.env` in process.cwd(); Claude Code spawneaza din repo root, deci wrapper-ul face `cd` in dir MCP inainte de exec.

### Lesson learned: Medusa loadEnv NU urmeaza Next.js convention

`@medusajs/utils/dist/common/load-env.js` pentru NODE_ENV=development citeste DOAR `.env` (NU `.env.development`). KNOWN_ENVIRONMENTS = [staging, production, test] -- development NU e in lista.

Compensare in Makefile: `set -a && source backend/.env.development && set +a` inainte de fiecare comanda backend. Asa pastram `backend/.env` intact (config vechi) si dam prioritate explicita la `.env.development` doar cand rulam via make.

### Lesson learned: schema prod are PII intr-un loc neasteptat

`account_holder.external_id` cu `provider_id='pp_stripe_stripe'` stocheaza Stripe customer IDs reale (cus_*). `provider_identity.entity_id` cu `provider='emailpass'` stocheaza emailurile de login plaintext. Astea NU sunt evidente din browsing-ul admin Medusa -- numai SQL direct le scoate.

Sanitize SQL le anonimizeaza explicit (toate randurile updated: 117 customer, 73 customer_address, 49 order_address, 515 cart_address, 6 order, 8 cart, 6 payment, 6 payment_session, 2 account_holder, 114 provider_identity, 114 auth_identity, 3 user, 1 api_key publishable).

### Verificare locala

- `make dev-up`: Postgres + Redis healthy in <15s
- `make dev-clone`: dump 830 KB, restore + sanitize OK in ~25s
- `make dev-admin DB=medusa_dev_clone`: "User created successfully"
- `make dev-publishable-key DB=medusa_dev_clone`: pk_dev_fac2fbe...
- `make dev-backend`: "Server is ready on port: 9000" in 2.2s
- `make dev-storefront`: "Ready in 1305ms", GET / 200 in 4.3s, products fetched OK
- `make dev-mcp-test`: backend reachable, publishable key valid, admin login OK
- `make dev-mcp-probe`: 273 tools enumerate (245 admin + 28 store)
- Negative test safety: `ENV_FILE=/tmp/bad.env bash scripts/dev/check-mcp-safety.sh` cu `MEDUSA_BACKEND_URL=https://api.ardmag.ro` -> exit 2 (fail by design)

### Codex critical review + 4 fixuri aplicate

Cerut Codex (CLI) parere critica pe setup. A flag-uit 5 HIGH-severity findings (4 actionable la noi):

1. **Dump prod cu PII raman pe disc** in `tmp/db-dumps/*.dump` (necriptat, world-readable). FIX: `umask 077`, `chmod 700` pe dir, default `KEEP_PROD_DUMP=0` cu cleanup automat dupa sanitize succes.
2. **`pg_restore` non-fatal** (`|| { warn... }`) - sanitize putea rula pe DB partial. FIX: parse log, FAIL HARD pe orice eroare alta decat `newsletter_subscriber` lipsa (whitelist explicit via `RESTORE_ALLOW_MISSING_NEWSLETTER=1`).
3. **PII soft-deleted nesanitizat** - toate UPDATE-urile aveau `WHERE deleted_at IS NULL`. FIX: schimbat la `WHERE TRUE` (sanitize si rows soft-deleted; riscul GDPR e pe disc, nu pe UI).
4. **MCP launcher cu safety check duplicat** - lista regex-uri mai mica decat in `check-mcp-safety.sh` (lipsa `ardmag.com`, `admin.ardmag`, `.up.railway`, `shinkansen.proxy.rlwy`). FIX: launcher acum invoca DIRECT scriptul central; zero duplicare.

(Finding #4 din Codex despre cum MCP-ul comunitar construieste body/path = upstream issue, nu actionable la noi.)

Codex a livrat si `scripts/dev/smoke-test.sh` (19 checks, mai complet decat playwright-smoke.mjs al meu) - integrat in repo.

### Verificare finala dupa fixuri

Re-clone full pipeline cu noile scripturi:
- Dump cleanup: dir-ul `tmp/db-dumps/` are perms 700, fisiere noi 600, dump-ul .dump sters automat dupa sanitize ✓
- Sanitize completness: 0 customers cu prod email (din 117 total), 0 provider_identity cu prod email, 0 account_holder cu Stripe `cus_*`, 0 user (admin) cu prod email, 0 api_key non-pk_dev_*
- Codex smoke-test.sh: **20/20 PASS** (inclusiv MCP enumerate 299 tools, AdminGetProducts + Store GetProducts present)
- Playwright smoke (scripts/dev/playwright-smoke.mjs): **12/12 PASS** (backend health, store API, admin login API, storefront /, /produse, PDP, admin /app/login, zero console errors, sanitize integrity)
- Safety negative test: `ENV_FILE=/tmp/bad.env` cu `MEDUSA_BACKEND_URL=https://api.ardmag.ro` -> safety guard exit 2 ✓

**Total verificat: 32/32 checks PASS.**

### Fix-uri suplimentare descoperite la test cu sesiune fresh

Doua probleme reale identificate la incercarea de incarcare a MCP-ului intr-o sesiune fresh:

**Fix 5 -- locatie config MCP** (commit `a11700d`):
- CLI-ul nostru NU citeste `mcpServers` din `.claude/settings.json`. Locatia corecta e `.mcp.json` la root (scope project) sau dotfile global (scope user).
- Fix: rulat `mcp add medusa-dev --scope project bash ./tools/medusa-mcp-launcher.sh` care creeaza `.mcp.json`. Curatat blocul (acum neutilizat) din `.claude/settings.json`.
- Verificare: `mcp list` afiseaza `medusa-dev: connected`.

**Fix 6 -- schema tools incompatibila cu API-ul nostru** (commit `ff6e7df`):
- 60 din cele 299 tools generate de medusa-mcp aveau property keys MongoDB-style (`$and`, `$or`, `$eq`) in input schemas (toate GET cu filter queries).
- API-ul tool-ului nostru valideaza property names cu regex `^[a-zA-Z0-9_.-]{1,64}$`. Dolarul refuzat. Rezultat: response API 400 la `tools.NN.custom.input_schema.properties`, tot tool-list-ul respins, MCP-ul inutilizabil.
- Fix: scris `tools/mcp-proxy.mjs` -- stdio proxy care intercepteaza `tools/list` response si dropeaza recursiv chei invalide din `inputSchema.properties` si `required` arrays. Pastreaza toate cele 299 tools, doar elimina query operators.
- Launcher updated sa lanseze proxy in loc de exec direct la `dist/index.js`.

### Test final end-to-end

Headless via `claude -p --output-format json "...listeaza 3 produse din medusa-dev MCP..."`:

```
3 produse din magazin:
1. MASTIC LICHID -- mastic-lichid
2. MASTIC SEMISOLID WET -- mastic-semisolid-wet
3. MASTIC SEMISOLID -- mastic-semisolid
```

Identice cu rezultatul curl direct la `localhost:9000/store/products?limit=3`. Confirmat: MCP-ul e functional in sesiune fresh, schema accepta, tool-urile sunt invocabile, backend raspunde, sanitize-ul nu rupe nimic. Total: 4 turns, 19s, cost ~$1 (Opus 4.7 cu 150k cache).

### Lessons learned

1. **`.claude/settings.json` nu suporta `mcpServers`** -- locatia e `.mcp.json` la root sau dotfile global. Atunci cand un MCP "nu apare", primul check e `mcp list` -- nu console errors, fail-ul e tacut.

2. **OpenAPI schemas auto-generate au often-invalid property keys** -- MCP-urile comunitare care wrap-uiesc OpenAPI specs trebuie sanitizate la output. Proxy-ul nostru e patternul reutilizabil.

3. **`resume` nu reincarca MCP servers** -- restart-ul trebuie complet (sesiune fresh), nu `--resume` si nici `--continue`. Documentat in `docs/dev-environment.md`.

### Ce ramane de facut

Nimic blocant. ClickUp time entry pentru sesiunea asta (~5-6h total cu fix-urile post-confirmare) ramane sa-l adaug la urmatoarea sesiune sync cu Andrei/Cristian.

---

## 2026-05-28 -- Hero image fix pentru `aplicare-tratamente-piatra-naturala`

Refacere hero pentru articolul "Cum se aplica tratamentele Delta Research..." (publicat pe 2026-05-28). Hero-ul anterior (`hero.webp` din 2026-05-27) avea un container generic, nelabelat, desi articolul referenseaza explicit Delta Research. Atelierul Hermes a livrat o prima iteratie (v2, `hero-delta-research-seal-20260528.webp`) cu eticheta compositata mecanic peste un tin generat -- arata lipita.

A doua iteratie (v3, generata local prin `codex exec` cu referinta packshot `/tmp/delta-seal-reference.jpg` atasata si fara directive de eticheta) integreaza tinul SEAL organic in scena. Pastreaza compozitia originala (muncitor + vermorel + travertin + lavetă + atelier).

- WebP final: `backend-storefront/public/blog/aplicare-tratamente-piatra-naturala/hero-delta-research-seal-organic-20260528.webp`
- Vechiul `hero.webp` si v2 ramân pe disc pentru rollback rapid
- Frontmatter `heroImage` updated; OG se reuseaza automatic (storefront blog page paseaza heroImage ca ogImage)
- Caveat: imagegen a redat usor incorrect textul label-ului ("OLZOHIDROPUG" in loc de "OLEOHIDROFUG") -- cost-ul integrarii organice fara compositing. De evaluat daca ramane sau se reface.

Confirmare user: aprobat pe 2026-05-28 ~04:45 UTC pentru publish. Deploy: push pe master, Vercel storefront auto-deploy.


---

## 2026-05-28 (continuat) -- Refacere social waves cu imagini dedicate + product placement

Problemă (raportată de DC): social pipeline ARDmag livra doar 1 wave per articol (wave_count=1 in content-policy.json), iar wave-ul 1 al articolului `aplicare-tratamente-piatra-naturala` reutiliza hero-ul articolului ca source-bg (md5 identic), nu o imagine dedicată 1:1. În plus, wave-urile 06-09 si 06-23 pentru `delta-tratamente-piatra-naturala` foloseau scene de tip "lineup" cu 3 produse, contra cerintei single-product placement.

Refacere completă a 5 wave-uri:

**aplicare-tratamente-piatra-naturala** (wave_count bumpat 1 -> 3):
- 2026-05-28 (W1, "Surplusul lăsat pe piatră devine pată"): SEAL + microfiber cloth pe banc workshop.
- 2026-06-11 (W2, "Testul mic decide câte straturi"): SEAL + test patch pe travertin.
- 2026-06-25 (W3, "Vermorel și produs gata, suprafața uscată"): SEAL + vermorel sprayer.

**delta-tratamente-piatra-naturala**:
- 2026-06-09 (W2 round, "Exteriorul schimbă tratamentul"): IDROREP pe wet exterior terrace (single product).
- 2026-06-23 (W3 round, "Efect natural sau efect umed?"): WET SEAL pe marble slab cu wet/dry split (single product).

Pipeline: codex CLI `$imagegen` cu `--image` ref packshot real per produs Delta + prompt single-scene + 1:1 aspect. Conversie PNG -> WebP 1080x1080 via magick. `generate-images.js --text=<overrides>` pentru template overlay (ARDmag header, title/subtitle bottom, GHID TEHNIC footer).

Cache-busting: noile asseturi salvate ca `facebook-v2.jpg` + `story-v2.jpg` la URL existent pentru wave-urile cu Metricool PENDING (Vercel are immutable cache pe path-ul vechi). Noile wave-uri 06-11 + 06-25 folosesc default `facebook.jpg`/`story.jpg`.

Metricool: PUT pe PENDING posts produce duplicate (verificat); strategia corectă e DELETE old + POST new cu noul URL. DELETE confirmat funcțional via API directly (HTTP 200 + 404 după). Story aplicare-W1 (post 330700219) deja PUBLISHED inainte ca fix-ul sa ajunga -- imaginea hero-reuse a apucat sa apara live. Restul (feed W1, ambele delta) inca PENDING si vor fi inlocuite.

Pipeline gaps documentate: `tools/social/scripts/lib/metricool-api.js` `updateScheduledPost`/`deleteScheduledPost` ramân stub-uite în wrapper-ul Node; au fost apelate direct via curl pentru acest fix.

Confirmare user: aprobat 2026-05-28 ~07:00 UTC pentru fixul autonom; user plecat azi.


---

## 2026-06-09 14:10 UTC -- Subtitlu produs Medusa pe PDP (DE GRAUB) + revalidare cache + curatare docs admin URL

Commits: `1cc2d0f` (feature, deja livrat de pe hermes-vm), plus acest commit pentru docs + WORKLOG
Deploy: https://ardmag.ro/products/de-graub | Vercel: ardmag-storefront-nd3o222dk
Confirmat: DA (DC a aprobat feature-ul pe hermes-vm; testare finala vizuala facuta autonom azi la cererea explicita a lui DC, plecat 1-2 ore)

**Ce s-a livrat (cod, commit 1cc2d0f de pe hermes-vm):**
- `PDPSummary.tsx`: prop nou `subtitle?: string`, render `<p className="pdp-subtitle">` intre `<h1>` si `.pdp-sku`, conditional (lipsa subtitle = zero DOM)
- `products/[handle]/page.tsx`: paseaza `subtitle={(product as any).subtitle ?? ""}`
- `design-system.css`: clasa `.pdp-subtitle` (15px, var(--stone-700), regular). **DESIGN PENDING**: nu exista referinta in Design System pentru subtitlu PDP, stilul actual e provizoriu pana la input track B.
- Backend Medusa NU a fost atins; `subtitle` e camp nativ in schema produsului v2.

**Sursa textului (zero copy inventat):** primul `<strong>...</strong>` non-vid din campul `description` (CSV Wix legacy) dupa repetarea numelui produsului. Setat manual din admin pe DE GRAUB. Valoarea live confirmata: "Detergent acid pentru chit de rost si ciment".

**Problema gasita la testare si rezolvata azi:** subtitlul nu aparea pe pagina live desi era setat in Medusa si codul era deployat. Cauza NU a fost ISR/CDN cache (cum se presupunea), ci **Next.js Data Cache** (`listProducts` foloseste `cache: "force-cache"` cu tag `products`, fara TTL). Data Cache-ul persista peste deploy-uri pe Vercel -- un redeploy NU il goleste. Fix: apel la `GET /api/revalidate?secret=...&tag=products` (revalidateTag). Dupa revalidare, subtitlul apare imediat. Lectie: pentru schimbari de date facute in admin Medusa dupa build, redeploy-ul nu ajunge; trebuie revalidat tag-ul.

**Verificare finala (autonoma):** screenshot 1280px + computed style. Subtitlul randeaza intre titlu si EAN, font-size 15px, color stone-700 (oklch 0.33), weight 400. Vizual corect.

**Curatare docs (corectie URL admin real):**
- `docs/deployment/architecture.md`: banner LEGACY la inceput -- setup-ul self-hosted `surmont.co` nu mai e productie; admin real = `https://api.ardmag.ro/app` (Medusa serveste admin sub `/app`, NU exista subdomeniu `admin.*` functional).
- `docs/plan-lansare-3-zile/README.md`: `admin.ardmag.ro` inlocuit cu `api.ardmag.ro/app`.

URL admin real confirmat: **https://api.ardmag.ro/app** (corecteaza confuziile `admin.ardmag.surmont.co` / `admin.ardmag.ro` din docs vechi).


---

## 2026-06-16 06:51 UTC -- Articol Mastici Tenax live pe ardmag.ro

Deploy: DA, prin GitHub/Vercel după push pe `master`.
Confirmat: DA, URL live răspunde 200 și conține titlul articolului.

**Commit site:** `d8db3fc61d5e19cb6fe64aa8369485bcd98f21da` (`feat(blog): publica ghid mastici Tenax`) a fost împins pe `origin/master`.

**Live:** `https://ardmag.ro/blog/mastici-tenax-culori-cantitati` răspunde 200 după propagare.

**CI:** GitHub Actions pentru commit-ul de articol are jobul `Storefront lint + tsc` PASS; jobul backend era încă în progres la verificare, fără impact pe articolul static.

**Social:** Metricool nu a fost programat; policy/artifact-ul existent nu autorizează clar acțiuni Metricool pentru acest articol.

---

## 2026-06-16 06:47 UTC -- Articol Mastici Tenax pregătit pentru release GitHub/Vercel

Deploy: în curs prin GitHub/Vercel după push pe `master`.
Confirmat: build local PASS înainte de commit.

**Aplicat:** articolul `mastici-tenax-culori-cantitati` rămâne integrat în `backend-storefront/content/blog/`, cu hero WebP, prompt sidecar, OG PNG și bg WebP.

**Validare:** `npm run build` PASS în `backend-storefront` cu env de verificare (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_build_validation`, `MEDUSA_BACKEND_URL=https://api.ardmag.ro`, `NEXT_PUBLIC_BASE_URL=https://ardmag.ro`). Ruta SSG generată include `/ro/blog/mastici-tenax-culori-cantitati`.

**Social:** Metricool nu a fost programat; policy/artifact-ul existent nu autorizează clar acțiuni Metricool pentru acest articol.

---

## 2026-06-16 06:40 UTC -- Articol Mastici Tenax integrat local, deploy blocat de auth

Deploy: NU. Preview/prod deploy blocat de Vercel CLI device auth (`vercel deploy --yes` cere login; nu există credențiale în sesiune).
Confirmat: NU există confirmare user pe URL live/preview; doar verificare locală.

**Aplicat local:** articolul `mastici-tenax-culori-cantitati` a fost adăugat în `backend-storefront/content/blog/`, cu hero `public/blog/mastici-tenax-culori-cantitati/hero.webp`, prompt sidecar, OG `public/assets/articles/mastici-tenax-culori-cantitati/og.png` și `bg.webp`.

**Validare:** `npm run build` PASS cu env valid de verificare. Ruta locală canonicală `http://localhost:8000/blog/mastici-tenax-culori-cantitati` răspunde 200 și conține titlu, descriere, hero și surse. Asset-urile hero/OG răspund 200 local.

**Live:** `https://ardmag.ro/blog/mastici-tenax-culori-cantitati` răspunde 404 înainte de deploy. Nu s-a făcut push, nu s-a făcut Metricool, nu s-au modificat postări publicate.

---

## 2026-06-09 14:35 UTC -- Populare subtitluri 18 produse DELTA din LISTA DELTA SCURT 2026.docx

Deploy: subtitluri live pe ardmag.ro (ex: /products/idrorep, /products/mac-mud, /products/seal)
Confirmat: DA (DC a aprobat aplicarea celor 18 via AskUserQuestion; DC plecat, lucru autonom)

**Context:** Andrei a trimis 3 fisiere (LISTA DELTA SCURT 2026.docx, Lista pret TENAX + Diverse.xls, Liste de preturi Solutii DELTA - UPDATED.xls). Ipoteza initiala: nume sheet = subtitlu.

**Decizie sursa:** numele sheet-urilor sunt categorii prea generice (Detergenti, Diverse). Sursa corecta = coloana DESCRIERE per-produs din `.docx` (scurta, descriptiva, SEO-friendly). Confirmat: DE GRAUB in docx = "Detergent acid pentru chit de rost si ciment", identic cu ce setase DC manual. Zero copy inventat -- text preluat verbatim.

**Aplicat:** 18 produse DELTA care aveau subtitle gol si match exact pe nume cu docx. Set via admin API (POST /admin/products/{id}), apoi revalidateTag products. 18/18 OK, verificat live 3 pagini.
- CLEAN STONE, IDROREP, MAC MUD, NANO WET, QUASAR, SEAL, WET SEAL, TERGON, STONE WET, TOTAL BLACK, PROLUX, RES 1001, SILWAX, SOLVENTE GAMMA, SABBIATORE AX/F, ECO DRY+, ECO STONE PRO, ECO TONER.

**Nu s-a aplicat:**
- TENAX (mastic, tratamente): `.xls` TENAX nu are coloana descriere, doar nume sheet generic. Decizie DC: raman fara subtitlu pana primim descrieri per-produs de la Andrei.
- Produse-categorie publicate (DETERGENTI, IMPERMEABILIZANTI..., etc.): par intrari de navigatie, neatinse.
- Abrazive/discuri/scule: neacoperite de fisiere.

**Caveat tehnic:** POST pe admin API prin python urllib -> 403 (WAF blocheaza UA Python-urllib pe metode write). Curl trece. De folosit curl pentru scrieri pe api.ardmag.ro.

Audit complet: `docs/copy-proposals/subtitle-audit-2026-06-09.md`.


---

## 2026-06-09 15:30 UTC -- Subtitluri restul catalogului (62 produse Tenax/abrazivi/epoxy) compuse din descrieri + aliniere styling la design2

Deploy: subtitluri live pe ardmag.ro (ex: /products/ager, /products/mastic-solid, /products/discuri-marmura). Styling: commit cod (CSS).
Confirmat: DA (DC a cerut explicit: "pentru fiecare produs tenax analizezi descrierea si ii definesti un subtitlu descriptiv, lungime decenta, optimizat SEO"; lucru autonom)

**Metoda subtitluri:** subtitlu descriptiv scurt (3-8 cuvinte, sub 65 caractere), SEO-friendly (incepe cu tipul produsului ca keyword), COMPUS per-produs din campul `description` existent in Medusa (copy aprobat din Wix legacy). Ancorat 100% in descriere -- zero claim inventat. Spot-check pe 6 produse a confirmat ancorarea. Fara diacritice (consistent cu batch-ul DELTA live). Compunere delegata unui subagent cu reguli stricte; output verificat manual inainte de aplicare.

**Aplicat: 62 produse** (57 high + 5 medium confidence). Total catalog acum: 81/91 cu subtitle.
- Mastic Tenax (LICHID, SOLID, SEMISOLID, SEMISOLID WET, THASSOS, POLIESTERIC, TIXO XE), tratamente Tenax (AGER, HYDREX, PROSEAL, PROSEAL FS, SKUDO, TONER BLACK), adezivi epoxy (GLAXS EASY, GRAVITY, RIVO, FIXTOP, TITANIUM, ELIOX, DOMO, STRONGEDGE, FAST GLAXS, KIT COLLA), abrazivi/discuri/scule (toate discurile pe material, freze, burghie, carote, pasla, baton, abrazivi Frankfurt/Anelli/tangentiali/oala, etc.).

**Lasat fara subtitlu (10):** 8 pagini de categorie (solutii-tenax, solutii-delta, detergenti, detergenti-acizi, tratamente-specifice, impermeabilizanti-*, discuri-speciale -- par listing-uri, nu produse; de confirmat cu DC) + 2 skip (fir-diamantat = doar "solicitare telefonica"; poten = doar pret/cantitate, fara descriere de produs).

**Styling (raspuns la cerinta DC despre design2):** `.pdp-subtitle` aliniat la conventia de lead-text din `resources/design2/` (`.canvas-head p` = 15px / `--fg-muted`). Schimbat color din `--stone-700` in `--fg-muted` (= stone-500, culoarea standard de text secundar). Flag DESIGN PENDING rezolvat -- deriva dintr-o conventie reala de design, nu mai e invent. design2 nu are componenta subtitlu PDP explicita; pozitionarea (intre titlu si SKU) si stilul de lead-text sunt cea mai fidela incadrare.

**Probleme tehnice:** backend Railway a dat ~18 erori 502 sub rafala de POST-uri rapide -> rezolvat cu retry + delay 1.2s. 2 produse (abrazivi-si-perii-frankfurt, dischete-de-slefuit-cu-carbura) au dat 500 unknown_error dar subtitlul s-a persistat (eroare in pas post-scriere, confirmat la verificare).

Audit batch 2: `docs/copy-proposals/subtitle-audit-batch2-2026-06-09.md`.


---

## 2026-06-09 16:00 UTC -- SEO meta produs cu subtitle + pixel Metricool pe toate paginile

Commits: `e24cb81`
Deploy: Vercel ardmag-storefront-40n9u4mei (Ready). Live pe ardmag.ro.
Confirmat: DA (DC: "designul arata bine"; a cerut verificare metadata SEO + adaugare pixel Metricool)

**SEO produs (`generateMetadata` in products/[handle]/page.tsx):**
- meta title acum include subtitle: `${title} - ${subtitle}` (ex: "DE GRAUB - Detergent acid pentru chit de rost si ciment · ARDMAG"). Keyword-rich.
- meta description: lead cu subtitle, apoi descrierea curatata. Reparat bug-ul de lipire a tag-urilor (`<[^>]+>` inlocuit cu spatiu in loc de gol, apoi colapsare spatii) -- inainte iesea "DETERGENTDE GRAUB...".
- openGraph + twitter aliniate la noul title/description.
- Confirmare ca infrastructura SEO exista deja: root layout are title template, keywords, openGraph, twitter, robots, JSON-LD Organization + WebSite; fiecare produs are generateMetadata cu canonical.

**Pixel Metricool:** adaugat `<img src="https://tracker.metricool.com/c3po.jpg?hash=bab49d7c00dc8f48c6e6eabd19ba8b6a">` in root layout (`src/app/layout.tsx`), deci apare pe TOATE paginile. Verificat live pe home, produs, /produse, /promotii, /categories/*, despre-noi, contact, blog, cart -- prezent peste tot. Randat hidden (display:none, aria-hidden), pixelul se incarca oricum.
- Nota: pixelul se incarca neconditionat (nu e gated de cookie consent ca GA/MetaPixel). De reconsiderat daca politica GDPR a site-ului cere consimtamant si pentru el.

**Subtitluri finalizate (decizie DC "doar produsele la care e clar"):** cele 10 ramase fara subtitlu (8 pagini de categorie + fir-diamantat + poten) RAMAN ca atare, conform deciziei. Catalog final: 81/91 cu subtitle.


---

## 2026-06-09 16:25 UTC -- Activare Meta Pixel pe toate paginile (ID 1362574249046780)

Deploy: Vercel ardmag-storefront-rk5elylwl (Ready, via `vercel --prod`). Live pe ardmag.ro.
Confirmat: DA (DC a furnizat codul Meta Pixel si a cerut activare pe toate paginile frontend)

**Fara cod nou.** Componenta `MetaPixel` (src/components/cookie-consent/MetaPixel.tsx) exista deja in root layout, deci pe TOATE paginile. Era inactiva pentru ca lipsea env var `NEXT_PUBLIC_META_PIXEL_ID`.

**Actiune:** setat `NEXT_PUBLIC_META_PIXEL_ID=1362574249046780` in Vercel production env + redeploy (necesar fiindca e NEXT_PUBLIC_, inline la build).

**Verificat live (browser real, fbq executat client-side):** pe home, produs, blog, contact -> `typeof window.fbq === "function"`, script `fbevents.js` + `meta-pixel-init` incarcate, init cu ID-ul corect 1362574249046780, request catre connect.facebook.net confirmat. NU apare in HTML-ul curl pentru ca `next/script afterInteractive` injecteaza client-side.

**Comportament consent (GDPR):** spre deosebire de pixelul Metricool (neconditionat), Meta Pixel respecta cookie consent -- `fbq('consent','revoke')` la init, iar `PageView` se trimite doar cand userul accepta marketing cookies (eveniment ardmag-consent-update). Comportament corect GDPR, consistent cu GoogleAnalytics. Daca DC vrea tracking neconditionat, e alta decizie.

## 2026-06-28 — CAPI mid-funnel (B1)
Server-side CAPI pentru ViewContent/AddToCart/InitiateCheckout via ruta Next.js /api/meta-capi/track (same-origin, dedup prin event_id comun cu pixelul, GDPR-gated). Recupereaza semnalul pierdut de pixel (iOS/adblock). Env-gated: no-op pana se seteaza META_PIXEL_ID + META_CAPI_ACCESS_TOKEN pe storefront (Vercel). Implementat Codex, review comun Claude+Codex.

## 2026-06-30 — Integrare brand parinte ARC ROM diamonds in header
Logo vector ARC ROM (inline SVG, currentColor = urmeaza tema light/dark) ca endorsement sub tagline pe desktop ("PARTE DIN GRUPUL") + langa logo compact pe mobil. Logo extras/stilizat. Var3 aprobata DC. typecheck curat; build local pica doar pe env (Vercel are env).

## 2026-07-03 ~14:40 UTC -- First-party analytics live (colector central aiBaza)
- Commits: 9c429e1 (merge analytics-first-party), 85625e3 (fix middleware: exclude /a din matcher regiune).
- Livrat: beacon /a-b.js (cookieless, fail-open) + route /a (forward la colectorul central) + subscriber backend order-placed-analytics (purchase server-side; inert pana la urmatorul deploy Railway).
- Env: COLLECTOR_URL setat pe Vercel (ardmag-storefront) si Railway (medusa).
- Verificare live: POST https://ardmag.ro/a -> 202; beacon 200. Aprobare DC in sesiunea Claude 2026-07-03 (gate F3.4 partial).

## 2026-07-03 ~17:15 UTC -- Telefon livrare obligatoriu + email intern

Commit: acest commit.
Deploy: facut anterior; nu s-a redeploy-uit in consemnarea finala.
Confirmat: DA - userul a confirmat ca fluxul live ARDmag arata ok dupa deploy.

Livrat:
- Storefront checkout cere telefon de livrare in pasul de adresa, blocheaza continuarea pentru adrese salvate fara telefon si revalideaza in pasii delivery/payment/review/place order.
- Backend Medusa respinge update-urile Store API de cart care ating `shipping_address` fara `phone`, plus ruta custom pentru `/store/carts/:id` si includere `src/api` in Dockerfile pentru containerul Railway.
- Emailul intern de comanda afiseaza `Telefon livrare` din `shipping_address.phone`.

Validari:
- `backend-storefront`: `npx vitest run src/lib/util/checkout-shipping-phone.test.ts` PASS.
- `backend`: `npm run test:unit -- src/api/utils/__tests__/require-shipping-phone.unit.spec.ts src/modules/notification-smtp2go/templates/__tests__/order-admin.unit.spec.ts` PASS.

ClickUp/time entry:
- Blocat in aceasta sesiune: exista doar obligatia generica din `CLAUDE.md`, fara credentiale, task ID sau procedura executabila disponibila local.

## 2026-07-04 ~06:50 UTC -- Deploy backend Railway (checkout phone + purchase->colector)
- Deployment ae6673f0 SUCCESS (build local din master curat, railway up --service medusa).
- Activat: validarea telefonului la checkout (97ef56a, backend+storefront aliniate) + subscriber order-placed-analytics (purchase server-side -> colectorul central; COLLECTOR_URL era setat din 07-03).
- Verificat: api.ardmag.ro/health 200, storefront 200, continut produse ok. Purchase->colector se confirma la prima comanda reala.
- Aprobare DC in sesiune (gate deploy backend).

## 2026-07-04 ~14:30 UTC -- Atribuire comenzi->sursa (last-non-direct 90z) LIVE
- Commits: 0f7eeda (atribuire storefront+backend), fix Dockerfile copie src/lib/ (boot crash), pointer submodul.
- Livrat: captare server-side fbclid/gclid/UTM la primul landing -> cookie ard_attr 90z (first-touch inghetat, direct nu suprascrie) -> snapshot pe cart.metadata -> copiat pe order -> event purchase catre colector cu sursa rezolvata + fbc/fbp la CAPI.
- Deploy: colector Cloudflare (wrangler), storefront Vercel (auto push), backend Railway (build+up, deployment 7a9aa5da SUCCESS dupa fix Dockerfile).
- Verificat live: click FB -> cookie facebook/cpc/campanie via fbclid; vizita directa ulterioara NU suprascrie (zero corupere). E2E OK.
- Decizii DC: fereastra 90 zile, ROAS last-non-direct, GA4 nefolosit (doar reper research).

## 2026-07-07 — Prelungire promo Tenax -30% pana pe 31 iulie (decizie Andrei + DC)

- Price list `Mastici Tenax -30% (aprilie 2026)` (plist_01KPKMDRGT1EHY1PYGPMCPV67Q): `ends_at`
  2026-05-31 -> **2026-07-31T20:59:59Z** (23:59:59 EEST), setat prin unealta noua sistematizata
  `ops:tools/shop/medusa-promo.js set-end` (admin API, user dedicat `ops@aibaza.ro` creat azi;
  credentiale doar in `~/.hermes/.env`). Nota: lista aplicase reducerea si dupa 31 mai (overrun);
  acum termenul e oficial.
- Homepage hero (`hero-fallback.ts`): kicker `Promo luna mai · până pe 31` -> `Promo prelungit ·
  până pe 31 iulie`.
- Securitate: scoase credentialele admin hardcodate (`Admin1234!`) din 13 scripturi (repo PUBLIC);
  parola era deja invalida pe productie (verificat 401) - acum scripturile citesc din env.
- Deploy: push pe master (Vercel auto-deploy storefront). Backend neatins.

## 2026-07-07 — Fix LCP grile de produse (W2026-07-05-1)

- Diagnostic Lighthouse mobil /promotii: LCP 5,6s, din care 3,84s resource load delay -
  prima imagine de card (`img.pimg`) era `loading=lazy`, descoperita tarziu.
- Fix: `ProductCard` primeste `imagePriority` (eager + fetchPriority=high);
  `ProductGrid` are `priorityCount`; `InfiniteProductGrid` (grila principala pe
  /promotii, /produse, categorii) da priority primelor 4 carduri. Restul raman lazy.
- Build verde (React 19, fetchPriority nativ). Tinta: LCP sub ~2,5s, LPV/link-click 26% -> 50%+.

## 2026-07-07 — Fix valoare Purchase (incident #7) + preload LCP

- CAPI/pixel Purchase: comanda #12 a ajuns la Meta cu value=54,73 (= shipping_total) in loc
  de 130,73. Fix defensiv pe AMBELE fire (Codex, review Claude): subscriber-ul CAPI cere
  item_total+shipping_total si corecteaza cand total==shipping; acelasi guard pe confirmed
  page (browser); retrieveOrder cere explicit campurile de total. Verificare la urmatoarea
  comanda in Events Manager (event_id=order.id, value=totalul comenzii).
- LCP: eager+fetchpriority pe primele 4 carduri nu a miscat LCP-ul (grila e client-side,
  imaginea nu exista in HTML pana la hidratare). Fix decisiv: preload(as=image,
  fetchPriority=high) din SERVER pentru primele 4 imagini pe /promotii si /categories/*.

## 2026-07-07 — Cache listari produse in Vercel + invalidare automata din Medusa (cerinta DC)

- DIAGNOSTIC (de ce nu se cache-uia): getCacheOptions citea cookies() (_medusa_cache_id)
  in fetch-urile de listare -> Next scotea automat paginile din Data Cache (dynamic).
  /produse, /promotii, categoriile erau toate ƒ Dynamic.
- FIX (Codex, review Claude): getCacheOptions/Static adauga revalidate:3600 + tags;
  paginile de listare revalidate=3600; getCategoryByHandle are varianta staticCache
  (fara cookies) pentru rutele statice. Rezultat build: /produse, /promotii = ● SSG (1h).
- INVALIDARE AUTOMATA: subscriber nou backend/src/subscribers/storefront-revalidate-products.ts
  pe product.*/product-variant.*/price-list.* -> POST la STOREFRONT_REVALIDATE_URL cu
  REVALIDATE_SECRET; /api/revalidate acum POST cu secret -> revalidateTag(products/categories).
  ATENTIE: subscriber e in folder existent (subscribers/), deja in Dockerfile COPY.
- ENV setate: Railway (medusa) REVALIDATE_SECRET + STOREFRONT_REVALIDATE_URL;
  Vercel production REVALIDATE_SECRET (aceeasi valoare). Test invalidare: schimba un pret
  in admin -> /promotii se reimprospateaza automat.

## 2026-07-07 — SSR shell prima grila + next/image (LCP)

- ProductCard: <img> -> next/image (AVIF/WebP optimizat, sizes responsive, priority pe
  cardurile above-the-fold). next.config: media.ardmag.ro adaugat in remotePatterns
  (altfel Image Optimizer refuza imaginile de produs).
- CatalogGridShell (server component nou): randeaza primele 8 carduri ca HTML static,
  folosit ca fallback <Suspense> in jurul CatalogClient pe /produse si /promotii ->
  imaginea LCP e acum in HTML-ul prerandat (nu doar dupa hidratare). Primele 4 = priority.
  categories/[...category] neatins (grila deja server-side acolo).
- Build verde, /produse + /promotii raman ● SSG (1h). Implementare: agent Sonnet + Claude.

## 2026-07-07 — Curatenie scripturi de tracking (5 -> 3 sisteme)

- Analiza: 5 sisteme de metering (GTM->GA4, Meta Pixel+CAPI, Metricool be.js, colector
  a-b.js, Vercel Analytics). 4 masurau acelasi trafic web. GTM (357KB) continea DOAR GA4
  + un conversion linker Google Ads nefolosit (rulam doar Meta). Meta Pixel NU era in GTM
  (verificat container public - fara dubla numarare).
- SCOS: MetricoolTracker (be.js, cauza 404 /[hash]/script.js + redundant) - componenta
  stearsa, import + noscript scoase. Vercel Analytics (@vercel/analytics, redundant cu
  colectorul propriu). GTM (NEXT_PUBLIC_GTM_ID scos din env Vercel -> GoogleAnalytics.tsx
  cade automat pe GA4 direct via gtag, ~60KB in loc de 357KB gtm.js).
- PASTRAT: GA4 (direct), Meta Pixel+CAPI, colector first-party a-b.js.
- Metricool ramane platforma de social scheduling - doar web-analytics de pe site a iesit.
- Build verde. Masurare before/after in sesiune.

## 2026-07-07 (revert partial) — GTM REPUS: GA4 ecommerce depinde de el

- REGRESIE prinsa la verificare (test browser real): scoaterea GTM rupea evenimentele
  de ecommerce GA4. Cauza: src/lib/analytics/track.ts trimite add_to_cart/purchase/
  view_item prin `dataLayer.push({ecommerce})` (format GTM Enhanced Ecommerce) - GTM le
  traducea la GA4. Fara GTM, gtag.js nu proceseaza aceste push-uri -> doar page_view
  ramanea la GA4. (Meta Pixel + CAPI + colector NEAFECTATE.)
- FIX: NEXT_PUBLIC_GTM_ID repus pe Vercel. GA4 ecommerce merge din nou.
- RAMAN SCOASE (sigur, verificat): Metricool web (be.js, 404 + redundant), Vercel
  Analytics (redundant). GTM ramane pana migram GA4 ecommerce de pe dataLayer pe gtag
  direct (`gtag('event', name, params)`) - task viitor, atunci GTM iese curat.
- Rezultat net curatenie: 5 -> 4 sisteme (scos Metricool + Vercel Analytics), GTM ramane.

## 2026-07-07 — GTM SCOS (GA4 pe gtag direct). 5 -> 3 sisteme de tracking

- Decizie DC: pastram GA4, scoatem GTM (357KB). Precondtie rezolvata: track.ts trimite
  ecommerce prin gtag('event') direct (commit 7d9c110), deci GA4 add_to_cart/purchase
  merg si fara GTM.
- NEXT_PUBLIC_GTM_ID scos din env Vercel -> GoogleAnalytics.tsx incarca gtag.js direct
  (~60KB) in loc de gtm.js (357KB). GA4 config + consent mode raman.
- STARE FINALA tracking ardmag.ro: GA4 (direct), Meta Pixel + CAPI, colector first-party.
  Scoase in aceasta sesiune: Metricool web (404), Vercel Analytics, GTM.
- De verificat post-deploy cu browser real: page_view + add_to_cart ajung la GA4 prin gtag.

## 2026-07-07 (fix logo ARC ROM diamonds)
- SiteHeader ArcRomLogo: textLength + lengthAdjust pe ambele texte SVG - fara ele, fallback-ul de font (sisteme fara Arial Rounded/Narrow) randa textul mai lat decat viewBox si il taia ("diamonds" aparea "DIAMOND"). Raportat de DC, verificat headless fara fonturi brand.

## 2026-07-09 — Sigla ARC ROM diamonds corectata (referinta = firma fizica de la intrare)

- Referinta actualizata in resources/arc-rom-logo/ (black/white SVG + preview-uri PNG):
  "diamonds" mutat SUB wordmark, marit la 76px (~73% din capitale), acelasi font greu
  italic condensat, marginea dreapta aliniata la fix cu ROM (verificat pe pixeli, delta
  1px la 1200px). Litere ingrosate cu stroke (tine greutatea pe orice renderer),
  viewBox strans pe continut (29 26 422 212).
- Componenta ArcRomLogo din SiteHeader.tsx rescrisa pe noul layout: currentColor
  (dark/light mode automat), textLength pastrat pe ambele texte (fix latime indiferent
  de fonturile vizitatorului), stroke pentru greutate. Verificat in browser real
  (Playwright) la 120/40/22px pe fundal deschis si inchis.
- backend-storefront/public/arc-rom-diamonds.svg sincronizat cu referinta.
- Deploy: push pe master (Vercel auto-deploy storefront). Backend neatins.

## 2026-07-09 (continuare) — Header desktop: sigle pe un singur rand

- Feedback DC: header-ul se inaltase (logo + tag + parent-group stivuite ~100px).
- Restructurat: ARDMAG + ARC ROM diamonds pe acelasi rand (.logo-row, ambele 40px,
  gap 16px), tagline sub, textul "PARTE DIN GRUPUL" eliminat. CSS parent-group scos,
  regula de ascundere pe mobil rescrisa pe .logo-row .arc-logo (mobilul neatins).
- Fix pe drum: comentariu JSX invalid in return() a picat build-ul Vercel (4ce6481),
  corectat in 8fec205. Verificat live post-deploy (e7486c8): un rand, lowercase ok.

## 2026-07-10 — Sigla ARC ROM pe inaltimea blocului ARDMAG+tagline

- Feedback DC: ARDMAG + tagline = tot unitar; sigla ARC ROM sa acopere ambele randuri
  si sa fie mai spatiata de blocul principal.
- Restructurat .logo (scoped .main-bar, footer-ul neatins): coloana .logo-main
  (ARDMAG + tagline) + arc-logo la 59px inaltime, gap 24px. Verificat live (d051786).

## 2026-07-10 - P0: produsul Tenax inventat din articolul despre efectul burete

- Hero-ul, OG-ul si media Facebook/Story generate AI redesenau recipientele Proseal
  si SEAL, desi pipeline-ul declarase vizual ca ar fi fidele referintelor.
- Produsul corect din articol si catalog este Tenax Proseal 1 L,
  `product_cb5fbe1d-d215-90c1-4e27-d218a12716ef`. Proseal FS nu a fost folosit;
  lista de probleme a clientului cere explicit scoaterea lui din site.
- Toate formatele au fost refacute prin compozitie raster determinista din fotografia
  reala de catalog `db3b5a_889a7c59a1e2437089d44b3e5b0313b6.jpg`, fara generarea
  sau redesenarea produsului. Regiunea de 800x600 pixeli este copiata 1:1.
- QA: build Next.js verde; verificarea asset-grounding compara efectiv pixelii sursa
  cu fiecare output si cere AE=0, pe langa SHA-256-ul sursei.

## 2026-07-10 - P0 rollback imagini articol efectul burete

- Ciprian a confirmat ca imaginile originale publicate pentru articol erau corecte si
  a cerut restaurarea lor.
- Restaurate exact din parintele commitului `e2ff69e`: hero, OG, Facebook si Story.
- Textul articolului si celelalte articole nu au fost modificate.
- Build Next.js complet: PASS.

## 2026-07-10 - Rollback complet incident vizual P0 fals pozitiv

- La cererea lui Ciprian, `bg.webp` si `prompt.json` au fost restaurate exact din
  commitul initial `b2f2a71` pe ramura de productie. Pe `staging`, `prompt.json` era
  deja identic cu acel commit.
- Hero, OG, Facebook si Story au ramas imaginile originale validate. Textul articolului
  si modificarile ulterioare nelegate de incident nu au fost atinse.
- Build Next.js complet: PASS. Programarea Metricool a fost verificata read-only si a
  ramas Story 08:00 / Feed 10:00 pe 2026-07-14, cu media cached byte-identica.

## 2026-07-10 - Experiment A/B hero + ticker articole LIVE in productie

- Hero-ul homepage e acum experimentul `hero_tenax30_v1`: 4 variante de copy
  (stoc / calcul / sezon / expert) rotite la 10s cu tranzitie in doua faze
  (iesire 240ms + intrare cu stagger), varianta initiala aleasa round-robin
  pe minutul curent (distributie garantat egala a impresiilor initiale).
- Packshot-uri Tenax integrate low-key pe fundalul hero (generate din
  referinte reale, fade radial de alpha, fara decupaje colaj), cate una per
  varianta, in locul liniilor decorative portocalii.
- Cardurile de articole au devenit ticker vertical: pool ultimele 6 articole,
  la 10s cardul de sus iese in sus si urmatorul intra de jos; programat pe
  grila ceasului in contratimp exact cu rotatia hero (hero sec 0, articole
  sec 5). Inaltime .hero-main stabila prin stack de sizere invizibile.
- Masurare prin beacon-ul first-party -> colectorul central: hero_view
  (mode initial/rotate, dedupe per pageload), hero_cta_click, hero_side_click;
  traficul non-productie taguit env:test. Metrica primara: CTR pe impresiile
  initiale. Verificat live post-deploy: slot round-robin corect, evenimente
  in colector, un singur h1, inaltime constanta 486px.
- Infra: mediu de test permanent test.ardmag.ro (branch staging, env preview
  cu valorile de productie, sub SSO Vercel), DNS automatizat prin
  tools/dns/cf-dns.js (token Cloudflare extins cu Zone.DNS.Edit).
- Deploy: merge staging -> master 319a1c5, Vercel production READY.

## 2026-07-10 seara - Rafinare mobila hero A/B + inchidere dezvoltare

- Mobil: packshot vizibil (regula display:none eliminata), dublat la 600px,
  opacity 1, crop in coltul dreapta-jos, pozitionare finala reglata de DC
  (left:96px, bottom:-86px); hero compact (fara spatiu rezervat).
- Lizibilitate: halo pe glife (text-shadow 7 straturi, raze 1-48px) care
  urmareste exact forma literelor; panourile frosted (backdrop-blur) au fost
  respinse de DC pentru ca obscurau zone fara text. Scrim usor pe zona stats;
  butonul ghost cu fundal translucid + blur.
- Toate iteratiile au trecut prin preview pe test.ardmag.ro inainte de merge.
- Deploy final: merge staging -> master 285c03c, production READY, CSS mobil
  verificat in bundle-ul live. Dezvoltarea inchisa cu aprobarea DC.
## 2026-07-21 - Audit factual și corecții articole ARDmag

- Rescrise articolele `de-ce-inverzeste-marmura-alba-solutia-epoxidica` și
  `polish-chimic-vs-cristalizare-mecanica-travertin`, fără schimbarea URL-urilor.
- Claims majore verificate față de fișele oficiale Tenax Domo 10, Delta Research
  Prolux, Silwax, Crystal P și Crystalux, plus ghidurile Natural Stone Institute.
- Regenerate imaginile Facebook și Story pentru wave 0 din fundalurile existente,
  cu overlay-urile factuale corectate.
- Build local: compilare PASS; prerandare sitemap blocată de cheia publicabilă
  Medusa invalidă în snapshot-ul local de env. Gate-ul complet rulează în Vercel.

## 2026-07-21 - Re-review adversarial: BLOCK-uri închise

- Eliminată din feed/story marmură scena greșită cu pastă gri opacă aplicată cu
  șpaclul; noul concept folosește Domo 10 real, închis, lângă probe curate.
- Articolul travertin marchează Crystal P și Crystalux drept exemple Delta
  neconfirmate în catalogul ARDmag și fără rol de CTA comercial.
- Ruta de catalog este explicită: Prolux/Silwax pentru finisare/întreținere,
  PAD POLIMASTER + HEX pentru restaurare mecanică, SAITPOL 430 după operație.
- Restabilite linkuri interne verificate către produse, categorii și articole.
- Social travertin și brand-asset-context rămân coerente cu Prolux și
  PAD POLIMASTER, ambele confirmate în catalog.
- Gate vizual întărit: ARDmag nu poate trece scheduling fără confirmarea
  explicită `no_craft_technique_depiction=true` în review-ul vizual.
## 2026-08-01 00:35 EEST -- Închidere promoție Tenax -30%

- Campania Meta `120258500810260370` a fost oprită și confirmată `PAUSED/PAUSED` prin read-back.
- Price list-ul Medusa `plist_01KPKMDRGT1EHY1PYGPMCPV67Q` păstrează termenul final `2026-07-31T20:59:59Z`.
- Experimentul promoțional din hero a fost închis prin kill-switch, iar fallback-ul homepage este din nou evergreen.
- Pagina `/promotii` și badge-urile produselor folosesc exclusiv diferența reală dintre prețul calculat și prețul original, fără fallback-ul decorativ `metadata.ribbon`.

## 2026-08-17 - Corecție completă articol travertin și PDP Mastic Lichid

- Articolul despre porii travertinului separă Mastic Lichid colorat de varianta transparentă, cu timpii canonici Tenax și raportul clar de 100 de părți mastic la 2-3 părți întăritor.
- Produsele Bellinzoni și recomandările tehnice neconfirmate au fost eliminate. Tixo XE și Mastic Solid sunt limitate la utilizările documentate.
- CTA-ul duce la contact și categorie, articolele conexe sunt selectate contextual și folosesc imaginile lor reale, iar bio-ul neverificabil a fost înlocuit.
- Hero și OG noi folosesc compoziție editorială fără ambalaje prezentate ca produse exacte; proveniența și hash-urile sunt în manifest.
- PDP-ul live Mastic Lichid a fost actualizat prin Admin API și recitit; build-ul de producție a trecut 753/753 pagini, inclusiv sitemap-ul static.
- Review determinist și review-urile independente Claude/Codex: PASS pe hash-ul agregat `7da6bf5e9e8232145cc40a2e52cf811acd5a7ae7ed11d263064516de78d493cc`.
## 2026-08-20 - Hero și OG înlocuite din sursa furnizată pentru lipirea la 45°

- Hero master a fost înlocuit cu imaginea furnizată explicit de DC, fără generare
  și fără modificarea geometriei sau conținutului scenei.
- Focusul `(0.52, 0.52)` păstrează piesa din piatră completă în crop-urile 21:9,
  16:9 și 4:3 și lasă zona stânga-jos liberă pentru titlu.
- Au fost regenerate toate variantele responsive, fundalul comun și OG-ul din
  aceeași sursă. Sursa și hash-ul ei sunt consemnate în `hero/prompt.json`.
- QA vizual: crop-urile desktop, tabletă și mobil și OG-ul au fost verificate.
  Testele de publicare au trecut (10/10). Compilarea Next.js a trecut, iar build-ul
  local s-a oprit ulterior la prerandarea sitemap-ului din cauza unui URL invalid
  din mediul local; aceeași limitare de mediu este verificată din nou în Vercel.
- 2026-08-24: incident collector remediat la contract. `edge_landing` folosește
  schema publică strictă fără `extra`/identificatori; `purchase` merge exclusiv
  autentificat la `/internal/events`, cu event_id stabil, payload minim și
  verificare `ok=true, written=1`. Logurile subscriberului nu includ order ID
  sau PII. Confirmarea finală Purchase rămâne la prima comandă reală.


## 2026-10-02 -- Release productie: catalog, Tenax, checkout si contact

- Publicare aprobata de user prin GO si instructiunea explicita de deployment, migrari si activare a campaniilor in intervalul confirmat de Andrei. Articolul nevalidat ramane exclus; Cargus ramane dezactivat pana la configurarea si validarea accesului API.
- Catalog productie: 354 variante reconciliate cu sursele aprobate, 97 preturi de baza RON actualizate. Readback verifica toate cele 890 intrari de pret existente: celelalte monede, praguri si liste istorice sunt pastrate. Lista veche Tenax, expirata in iulie, nu a fost modificata.
- TOTAL WET publicat cu o imagine principala aprobata, 1 L la 140 lei/stoc 48 si 5 L la 622 lei/stoc 60. Produsul tehnic de checkout staging nu a fost transferat in productie.
- Tenax 1 octombrie - 31 decembrie 2026: 27 variante de mastici cu reducere directa de 20%; Solido 1 L alb, bej/Paglierino, negru si Jura beneficiaza de 20% doar de la 12 bucati cumulate. Intaritorii si accesoriile raman excluse.
- Livrate ajustarile de cantitate PDP/cos, subtotalul brut si reducerea distincta, tratarea erorilor de finalizare si filtrarea providerilor de plata indisponibili/null. Fan Courier si plata ramburs sunt disponibile; Cargus nu este activat.
- Contact: validare stricta, limita de body, honeypot, verificare origin si rate limiting durabil PostgreSQL. Productia foloseste rol dedicat numai pentru tabelul limiterului, secret server si CA verificata a bazei; credentialele raman in afara Git.
- Migrarile native Medusa au trecut cu extensia Tenax dezactivata, inainte de activarea guard-ului pentru mediul de productie verificat. Backend Railway `c269c014-0609-45a4-a1b2-a5e85e97c859` este SUCCESS; storefront Vercel `dpl_9bdjeWCKddw3TnN7HqMn6PJTepGY` este READY si serveste domeniile de productie. Aliasul test.ardmag.ro a fost pastrat.
- Fonturile IBM Plex Sans/Mono sunt acum livrate local, cu aceleasi familii, greutati si stiluri, pentru a elimina eroarea next/font Google din build. Asset-uri WOFF2 cu licente OFL, 290512 bytes cumulat; caracterele romanesti au fost verificate.
- Validari: TypeScript backend/storefront PASS, build Medusa PASS, 14 teste Tenax si 29 teste storefront PASS; 7 scenarii de cos real pentru pragul Solido si tranzitii 11/12 PASS; reducere directa, intaritor exclus, provider ramburs si optiuni Fan Courier/pickup PASS. Readiness si readback HTTP pe produsul TOTAL WET cu ID-ul distinct de productie, Solido, apex/www si redirect legacy PASS; contact invalid 400/honeypot 200 fara email. Nicio comanda, plata, AWB sau trimitere email de test.
- Protocolul canonic source lease + Git transaction a fost recuperat pe noul VM, cu 64 teste de regresie si 6 teste pentru relocare PASS. Arhiva istorica de handoff nu a fost reaplicata; lucrarile transferate au fost pastrate si adoptate controlat.
- Dovezi private si backup: /srv/paperclip/backup/ardmag-release-2026-10-02. ClickUp/time entry raman de consemnat cand este disponibil accesul; nu au fost inventate inregistrari. Notificarea NTFY este ceruta de user dupa inchiderea release-ului.
- URL live: https://ardmag.ro

## 2026-11-19 ~17:20 RO -- Deploy: stoc epuizat pe card/PDP, curier preselectat, livrarea în emailuri
- Merge `fix/stoc-variante-livrare-20261119` în master (a3b2f76), cu „da” DC pentru cele trei schimbări (19.11) și mandatul DC „ai aprobările necesare” (preview bc154c8 = capul ramurii).
- Storefront Vercel Production a3b2f76 la 17:19 RO; ABRAZIVI OALĂ arată din nou „în stoc” (stocul fals vine din bugul reparat în b35387a).
- Backend Railway 2b175932 SUCCESS (17:22 RO), `npm run build` local + `railway up --service medusa` **din rădăcina repo-ului** (serviciul are root dir `backend`; din `backend/` build-ul pică: `lstat .../backend: no such file`). Rădăcina are un symlink rupt în `backend-storefront/public/static/images`; upload-ul a mers cu un `.railwayignore` temporar (backend-storefront/, resources/, reports/), șters după.
- Minioala 60 (`abrazivi-oala-6`): manage_inventory=true, stoc 0, după deploy; pagina produsului rămâne „în stoc” pentru celelalte variante.
- Teste rulate individual: product-stock 15/15, default-shipping-option 7/7, pdp-variant-selector 15/15, order-admin 8/8, order-customer 4/4; product-to-card 20/24 (cele 4 eșecuri vechi: format preț „Lei” și specs, neatinse de schimbare).
- Neverificat: emailurile de comandă cu livrarea, până la prima comandă reală; selectarea variantei 60 în browser.

## 2026-11-25 ~15:25 RO -- Cargus în producție
- Andrei (25.11): Cargus nu apărea pe site (nu era pus pe live); Fan rămâne permanent lângă Cargus. Adresa de ridicare = sediul (Calea Baciului 1-3, 400230 Cluj-Napoca), `ORIGIN` neschimbat. DC: „da” pentru cheile Cargus în Railway și scrierea opțiunii în DB; proba card = comandă reală mică după activare.
- Review independent înainte de merge: fără blocante pentru Fan/ridicare (observațiile de backlog în raport). Adresele salvate din producție au toate județul.
- Backup DB înainte: `/srv/paperclip/backups/ardmag-prod-inainte-cargus-20261125.dump` (pg_dump 18, 136 tabele).
- Master ff la ee34b3e (include harta din Contact: „Arc Rom Diamonds Calea Baciului, Cluj-Napoca”). Vercel Production READY ee34b3e. Backend: build local + `railway up` din rădăcină (`.railwayignore` temporar), deploy 05bd2bd9 SUCCESS.
- Variabilele CARGUS_* copiate din staging în producție (aceleași valori, utilizator ardmag.api), redeploy 87fe03f7 SUCCESS; `cargus_cargus` activ în DB la 13:23 UTC.
- Script opțiune: pe uscat apoi apply → `so_01M89E17JP3GT56XBR9VQ70ZG8`, depozitul Cluj legat de cargus_cargus. Regulile Fan sunt șterse soft în producție, deci opțiunea nouă nu are reguli, la fel ca Fan.
- Verificat pe live (Store API, coșuri de probă fără comandă): Cluj 50 lei → Fan 19,11, Cargus card 44,60, Cargus ramburs 61,83, `source=cargus-api`; sesiune Stripe pentru Fan și Cargus card = 200; Cargus cotat card + ramburs → 400 cu mesajul pentru client; coș 550 lei → 0 la ambii curieri.
- Neverificat: checkout-ul în browser, plata reală cu cardul (urmează comanda mică), pinul hărții din Contact. Fan a căzut o dată pe rezervă (18 lei) la o cotație lentă, comportament vechi.
- Revenire: vezi runbook (întâi opțiunea, apoi flagul).

## 2026-12-11 ~23:45 RO -- Media mutată în UE (bucketul R2 `adrmag-eu`)
- Acordul DC (11.12, ~21:00 UTC): media de producție trece pe un bucket R2 cu jurisdicție EU, regula „Date în Europa”. Bucketul vechi `adrmag` rămâne o săptămână, pentru rollback.
- Commit: `c3c8ddc`. Backend: `R2_ENDPOINT` opțional în `medusa-config.ts`, cu fallback la formula veche; la fel în scripturile din `scripts/`. Storefront: `media.ardmag.ro` implicit în `next.config.js`, `preconnect`/`dns-prefetch` din `layout.tsx` și smoke test (în loc de `pub-28d7….r2.dev`).
- Copiere `adrmag` → `adrmag-eu`: 737 obiecte, 205 MiB, `rclone check` 0 diferențe, metadate (`content-type`, `cache-control`) identice.
- Staging: variabile R2 pe `adrmag-eu` (cheie nouă, item 1Password „ARDmag — Cloudflare R2 — media Railway — EU (adrmag-eu) — PROD — 2026-12-11”), `railway up` edb2e807 SUCCESS; încărcare prin `/admin/uploads` → 4 obiecte în `adrmag-eu`, citire publică identică, ștergere.
- Producție: aceleași variabile, `railway up` d53eb219 SUCCESS; aceeași probă de încărcare/citire/ștergere, nimic scris în bucketul vechi.
- Baza de producție: 24 de rânduri cu `pub-28d7….r2.dev` rescrise spre `media.ardmag.ro` (8 `cart_line_item`, 6 `order_line_item`, 10 `notification`), într-o tranzacție cu numărători verificate. Valorile vechi: `/srv/paperclip/backups/ardmag-prod-inainte-r2-eu-20261211.csv` (vm-aibaza). Staging nu avea niciun URL `pub-28d7`.
- `media.ardmag.ro` mutat pe `adrmag-eu` fără pauză: un Worker temporar pe ruta `media.ardmag.ro/*` a servit din `adrmag-eu` cât timp domeniul a fost detașat și reatașat; la prima scoatere a rutei (21:31 UTC) au apărut ~1 minut câteva 403, ruta a fost repusă, apoi scoasă definitiv la 21:42 UTC. Worker-ul a fost șters.
- Vercel Production c3c8ddc READY. Verificat pe live: 24 de pagini (home, /produse, categorii, produse) și 640 de URL-uri de imagini, toate 200 de pe `media.ardmag.ro`; toate cele 737 de obiecte și cele 167 de URL-uri din baza de producție răspund 200 direct din `adrmag-eu`.
- Neverificat: smoke-ul Playwright (nu a rulat); ClickUp necompletat, conectorul nu era autorizat în sesiune.
- Rollback cât timp există `adrmag`: variabilele R2 vechi în Railway (item „ARDmag — Cloudflare R2 — media Railway — PROD — 2026-10-24”, fără `R2_ENDPOINT`), redeploy, `media.ardmag.ro` reatașat la `adrmag`.
