# System ewidencji sprzętu OSP

## 1. Opis projektu

System ewidencji sprzętu Ochotniczej Straży Pożarnej to aplikacja internetowa umożliwiająca zarządzanie wyposażeniem jednostki OSP.

Aplikacja umożliwia dodawanie, przeglądanie, edytowanie i usuwanie sprzętu. Przechowuje informacje o nazwie, kategorii, numerze ewidencyjnym, lokalizacji, stanie technicznym oraz terminach przeglądów.

Projekt realizowany jest w ramach przedmiotu Frameworki programowania.

## 2. Technologie

- **Next.js**: framework aplikacyjny, routing i API REST.
- **TypeScript**: język programowania.
- **SQLite**: baza danych przechowująca informacje o sprzęcie.
- **Node.js**: środowisko uruchomieniowe aplikacji.

W kolejnych częściach projektu przewidziano zastosowanie Bootstrapa do interfejsu użytkownika oraz Playwrighta do testów automatycznych.

## 3. Wymagania

- Node.js (projekt uruchamiany na wersji 26.14.0).
- npm.
- Git.

## 4. Instalacja i uruchomienie

Sklonuj repozytorium:

`git clone https://github.com/LukaszWysocki2003/ewidencja-sprzetu-osp.git`

Przejdź do katalogu projektu:

`cd ewidencja-sprzetu-osp`

Zainstaluj zależności:

`npm install`

Uruchom aplikację:

`npm run dev`

Aplikacja będzie dostępna pod adresem:

`http://localhost:3000`

Baza SQLite tworzona jest automatycznie w katalogu `data` podczas pierwszego użycia modułu bazy danych. Plik bazy nie jest przesyłany do repozytorium Git.

## 5. API REST

| Metoda | Endpoint | Opis |
|---|---|---|
| GET | `/api/sprzet` | Pobieranie listy sprzętu |
| GET | `/api/sprzet/1` | Pobieranie sprzętu o ID 1 |
| POST | `/api/sprzet` | Dodawanie sprzętu |
| PUT | `/api/sprzet/1` | Edytowanie sprzętu o ID 1 |
| DELETE | `/api/sprzet/1` | Usuwanie sprzętu o ID 1 |

### Przykład żądania POST

Adres: `/api/sprzet`

Przykładowe dane JSON:

```json
{
  "nazwa": "Agregat pradotworczy",
  "kategoria": "Sprzet elektryczny",
  "numer_ewidencyjny": "OSP-001",
  "lokalizacja": "Garaz OSP",
  "stan": "sprawny"
}
```

### Przykład odpowiedzi

Kod HTTP: `201 Created`

```json
{
  "id": 1,
  "nazwa": "Agregat pradotworczy",
  "kategoria": "Sprzet elektryczny",
  "numer_ewidencyjny": "OSP-001",
  "numer_seryjny": null,
  "lokalizacja": "Garaz OSP",
  "stan": "sprawny",
  "data_przegladu": null,
  "uwagi": null,
  "data_dodania": "2026-12-07 18:47:38"
}
```

Przykład przedstawia strukturę odpowiedzi. Identyfikator i data utworzenia zależą od danych w bazie.

## 6. Walidacja i obsługa błędów

API wykonuje podstawową walidację danych wejściowych oraz obsługuje błędy.

Przykładowe kody HTTP:

- `200 OK`: prawidłowe pobranie lub edycja danych.
- `201 Created`: dodanie nowego sprzętu.
- `204 No Content`: usunięcie sprzętu.
- `400 Bad Request`: niepoprawne dane wejściowe.
- `404 Not Found`: sprzęt nie istnieje.
- `409 Conflict`: numer ewidencyjny jest już zajęty.
- `500 Internal Server Error`: błąd serwera.

## 7. Struktura projektu

- `app/api/sprzet/route.ts`: pobieranie listy i dodawanie sprzętu.
- `app/api/sprzet/[id]/route.ts`: pobieranie szczegółów, edycja i usuwanie sprzętu.
- `lib/db.ts`: połączenie z bazą SQLite i definicja tabeli.
- `data/`: lokalna baza SQLite, wykluczona z repozytorium.

## 8. Dalszy rozwój projektu

W następnych etapach zaplanowano responsywny interfejs użytkownika z Bootstrapem, formularze obsługi sprzętu, wyszukiwanie i filtrowanie oraz automatyczne testy Playwright.