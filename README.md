# SULITÁRS – korai webalkalmazás

Modern, magyar nyelvű iskolaválasztó webapp kezdőprojekt. A felület bemutató módban adatbázis nélkül is elindul. Supabase-projekt csatlakoztatása után e-mailes belépés és profilmentés kapcsolható be.

## Fontos a nyilvános indulás előtt

A célközönség kiskorú diákokból is állhat. Ezért ezt a projektet **nem szabad változtatás nélkül nyilvánosan megnyitni**. Felelős felnőtt üzemeltetővel és adatvédelmi szakemberrel át kell nézni többek között:
- a GDPR és a magyar adatvédelmi/gyermekvédelmi követelményeket;
- az életkorhoz igazított tájékoztatást és a szükséges szülői/gondviselői hozzájárulást;
- az adatkezelési tájékoztatót, törlési kérelmeket és megőrzési időket;
- a moderálást, jelentést, tiltást, visszaélések kezelését és incidenskezelést;
- a nyilvános profilok és egyezések adatvédelmi modelljét.

Az első változat nem tartalmaz privát chatet, teljes nevet, születési dátumot vagy pontos helyadatot. A bemutató profilok kitaláltak.

## Iskolák megjelölése

A felületen a diák beírhat egy iskola-nevet, kiválaszthatja a találatok közül, majd megadhatja, hogy:
- **Oda jelentkezem**
- **Csak érdekel**

Több iskola is hozzáadható az „Az én iskoláim” listához. A bemutató módban a választás a böngészőben futó aktuális munkamenetben látható; Supabase-kapcsolattal és bejelentkezéssel az adatbázisba is menthető. A mostani iskolanév-lista minta, nem teljes hivatalos országos adatbázis.

## Helyi futtatás

1. Telepítsd a Node.js LTS verzióját.
2. A projekt mappájában futtasd: `npm install`
3. Másold le a `.env.example` fájlt `.env` néven.
4. A Supabase értékeket csak a felelős felnőtt által létrehozott projektből töltsétek ki.
5. Futtasd: `npm run dev`
6. A böngészőben nyisd meg a Vite által kiírt helyi címet.

Supabase nélkül is elindul bemutató módban. A minta iskolalista nem teljes és nem hivatalos.

## Supabase beállítás

1. A felelős felnőtt hozzon létre Supabase-projektet.
2. A Supabase SQL Editorban futtassa a `supabase/schema.sql` fájlt.
3. A Supabase Auth beállításainál engedélyezze az e-mailes OTP belépést, és állítsa be a megfelelő redirect URL-eket.
4. A Project URL-t és az anon/public kulcsot írjátok a `.env` fájlba.
5. A `VITE_` változóba soha ne kerüljön `service_role` vagy más titkos kulcs.

## Jelenlegi állapot és következő fejlesztések

- [x] Reszponzív, magyar nyelvű SULITÁRS felület
- [x] Iskolakereső bemutató adatokkal
- [x] Iskolák megjelölése és szándék kiválasztása
- [x] Supabase Auth csatlakozási alap
- [x] Alap adatbázis-séma és RLS szabályok
- [ ] Hivatalos, országos iskolajegyzék importja és karbantartása
- [x] Alap biztonságos, szerveroldali egyezéskereső RPC (további tesztelés szükséges)
- [ ] Szülői/gondviselői hozzájárulás és korosztályos folyamat
- [ ] Jelentés, tiltás, moderáció és admin felület
- [ ] Adatvédelmi/jogi felülvizsgálat
- [ ] Tárhely, domain és éles kiadás

A mostani verzió **fejlesztői kezdőprojekt**, nem publikált, éles szolgáltatás. A demo találatok nem valódi diákok.
