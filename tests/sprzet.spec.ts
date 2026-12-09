
import { test, expect } from "@playwright/test";

test("Wyświetlanie listy sprzętu OSP", async ({ page }) => {
  // Otwieramy stronę z listą sprzętu
  await page.goto("http://localhost:3000/sprzet");

  // Sprawdzamy nagłówek
  await expect(
    page.getByRole("heading", { name: "Lista sprzętu" })
  ).toBeVisible();

  // Sprawdzamy obecność tabeli
  await expect(
    page.getByRole("table")
  ).toBeVisible();

  // Sprawdzamy kolumnę numeru ewidencyjnego
  await expect(
    page.getByRole("columnheader", {
      name: "Numer ewidencyjny",
    })
  ).toBeVisible();
});


test("Wyszukiwanie sprzętu po numerze ewidencyjnym", async ({ page, request }) => {
  const numer = `TEST-SZUKAJ-${Date.now()}`;

  const odpowiedz = await request.post(
    "http://localhost:3000/api/sprzet",
    {
      data: {
        nazwa: "Sprzęt testowy do wyszukiwania",
        kategoria: "Sprzęt elektryczny",
        numer_ewidencyjny: numer,
        lokalizacja: "Magazyn OSP",
        stan: "sprawny",
      },
    }
  );

  expect(odpowiedz.status()).toBe(201);

  const sprzet = await odpowiedz.json() as { id: number };

  try {
    await page.goto("http://localhost:3000/sprzet");

    await page
      .getByPlaceholder("Nazwa, numer, kategoria lub lokalizacja...")
      .fill(numer);

    await expect(
      page.getByRole("row").filter({
        hasText: numer,
      })
    ).toBeVisible();

    await expect(
      page.getByText("Znaleziono urządzeń: 1")
    ).toBeVisible();

  } finally {
    await request.delete(
      `http://localhost:3000/api/sprzet/${sprzet.id}`
    );
  }
});


test("Dodawanie nowego sprzętu", async ({ page, request }) => {
  const numer = `TEST-PW-${Date.now()}`;

  try {
    // Otwieramy formularz
    await page.goto("http://localhost:3000/sprzet/nowy");

    // Wypełniamy wymagane pola
    await page.getByLabel(/Nazwa sprzętu/i)
      .fill("Sprzęt testowy Playwright");

    await page.getByLabel(/Kategoria/i)
      .selectOption({ index: 1 });

    await page.getByLabel(/Numer ewidencyjny/i)
      .fill(numer);

    await page.getByLabel(/Lokalizacja/i)
      .fill("Magazyn OSP");

    // Zapisujemy sprzęt
    await page.getByRole("button", {
      name: /Zapisz sprzęt/i
    }).click();

    // Sprawdzamy, czy sprzęt pojawił się na liście
    await expect(
      page.getByText(numer, { exact: true })
    ).toBeVisible();

  } finally {
    // Usuwamy dane testowe z bazy
    const odpowiedz = await request.get(
      "http://localhost:3000/api/sprzet"
    );

    if (odpowiedz.ok()) {
      const lista = await odpowiedz.json() as Array<{
        id: number;
        numer_ewidencyjny: string;
      }>;

      const testowy = lista.find(
        (s) => s.numer_ewidencyjny === numer
      );

      if (testowy) {
        await request.delete(
          `http://localhost:3000/api/sprzet/${testowy.id}`
        );
      }
    }
  }
});

test("Edycja istniejącego sprzętu", async ({ page, request }) => {
  const numer = `TEST-EDIT-${Date.now()}`;

  // Tworzymy urządzenie testowe przez API
  const odpowiedz = await request.post(
    "http://localhost:3000/api/sprzet",
    {
      data: {
        nazwa: "Sprzęt przed edycją",
        kategoria: "Sprzęt elektryczny",
        numer_ewidencyjny: numer,
        lokalizacja: "Magazyn OSP",
        stan: "sprawny",
      },
    }
  );

  expect(odpowiedz.status()).toBe(201);

  const sprzet = await odpowiedz.json() as { id: number };

  try {
    // Otwieramy formularz edycji
    await page.goto(
      `http://localhost:3000/sprzet/${sprzet.id}/edytuj`
    );

    // Zmieniamy nazwę
    await page.getByLabel(/Nazwa sprzętu/i)
      .fill("Sprzęt po edycji Playwright");

    // Zapisujemy zmiany
    await page.locator('form button[type="submit"]').click();

    // Sprawdzamy dane zapisane w bazie
    await expect.poll(async () => {
      const wynik = await request.get(
        `http://localhost:3000/api/sprzet/${sprzet.id}`
      );

      if (!wynik.ok()) return null;

      const dane = await wynik.json() as { nazwa: string };
      return dane.nazwa;
    }).toBe("Sprzęt po edycji Playwright");

  } finally {
    // Usuwamy urządzenie testowe
    await request.delete(
      `http://localhost:3000/api/sprzet/${sprzet.id}`
    );
  }
});

test("Walidacja formularza - brak nazwy sprzętu", async ({ page }) => {
  // Otwieramy formularz dodawania sprzętu
  await page.goto("http://localhost:3000/sprzet/nowy");

  // Próbujemy zapisać pusty formularz
  await page.getByRole("button", {
    name: /Zapisz sprzęt/i,
  }).click();

  // Pole nazwy powinno być nieprawidłowe
  
const czyBrakujeNazwy = await page
  .getByLabel(/Nazwa sprzętu/i)
  .evaluate(
    (element) =>
      (element as HTMLInputElement).validity.valueMissing
  );

expect(czyBrakujeNazwy).toBe(true);


  // Formularz nie powinien nas przekierować
  await expect(page).toHaveURL(
    /\/sprzet\/nowy\/?$/
  );
});
