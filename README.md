# File backend

Express API, amely az üdítőket egy FTP szerveren lévő `uditok.txt` fájlban tárolja.

A fájl soronként `nev;liter;bubis_e` (például `Fanta;1.5;true`), az id a sor sorszáma.

## Futtatás

```bash
docker compose up -d --build
cp .env.example .env
pnpm install
pnpm start
```

Más FTP szerverrel (például Rebex Tiny FTP) a `.env` fájlban kell megadni a címet és a belépési adatokat. Az `uditok.txt` legyen a felhasználó gyökérmappájában.

## Végpontok

| Metódus | URL | Törzs | Válasz |
|---|---|---|---|
| GET | `/uditok` | | `[{"id":1,"nev":"Sprite","liter":1,"bubis_e":true}]` |
| GET | `/udito/:id` | | `{"id":1,"nev":"Sprite","liter":1,"bubis_e":true}` |
| POST | `/udito/:id` | `{"nev":"Sprite","liter":1,"bubis_e":true}` | `{"id":2,"nev":"Sprite","liter":1,"bubis_e":true}` |
| PATCH | `/udito/:id` | a módosítandó mezők | `{"id":1,"nev":"Schweppes","liter":1.5,"bubis_e":true}` |
| DELETE | `/udito/:id` | | `{"deletedId":1}` |

A `POST` az `:id` sorszámú helyre szúrja be az új üdítőt, a mögötte lévők sorszáma eggyel nő.
