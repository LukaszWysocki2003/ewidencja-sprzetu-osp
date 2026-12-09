
import { NextResponse } from "next/server";
import db from "@/lib/db";


export async function GET() {
  try {
    const sprzet = db
      .prepare("SELECT * FROM sprzet ORDER BY id DESC")
      .all();

    return NextResponse.json(sprzet);
  } catch (error) {
    console.error("Blad pobierania sprzetu:", error);

    return NextResponse.json(
      { error: "Nie udalo sie pobrac sprzetu" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    let dane;

    try {
      dane = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Niepoprawny format JSON" },
        { status: 400 }
      );
    }

    const {
      nazwa,
      kategoria,
      numer_ewidencyjny,
      numer_seryjny,
      lokalizacja,
      stan,
      data_przegladu,
      uwagi,
    } = dane ?? {};

    if (
      typeof nazwa !== "string" ||
      !nazwa.trim() ||
      typeof kategoria !== "string" ||
      !kategoria.trim() ||
      typeof numer_ewidencyjny !== "string" ||
      !numer_ewidencyjny.trim() ||
      typeof lokalizacja !== "string" ||
      !lokalizacja.trim()
    ) {
      return NextResponse.json(
        { error: "Wypelnij wszystkie wymagane pola" },
        { status: 400 }
      );
    }

    const dozwoloneStany = [
      "sprawny",
      "uszkodzony",
      "wycofany",
    ];

    if (stan !== undefined && !dozwoloneStany.includes(stan)) {
      return NextResponse.json(
        { error: "Niepoprawny stan sprzetu" },
        { status: 400 }
      );
    }

    // Walidacja pol opcjonalnych
    const polaOpcjonalne = [
      numer_seryjny,
      data_przegladu,
      uwagi,
    ];

    if (
      polaOpcjonalne.some(
        (wartosc) =>
          wartosc !== undefined &&
          wartosc !== null &&
          typeof wartosc !== "string"
      )
    ) {
      return NextResponse.json(
        { error: "Niepoprawny typ danych opcjonalnych" },
        { status: 400 }
      );
    }

    // Sprawdzenie poprawnosci daty przegladu
    if (
      typeof data_przegladu === "string" &&
      data_przegladu !== ""
    ) {
      const data = new Date(
        `${data_przegladu}T00:00:00Z`
      );

      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(data_przegladu) ||
        Number.isNaN(data.getTime()) ||
        data.toISOString().slice(0, 10) !== data_przegladu
      ) {
        return NextResponse.json(
          { error: "Niepoprawna data przegladu" },
          { status: 400 }
        );
      }
    }

    const istnieje = db
      .prepare(
        "SELECT id FROM sprzet WHERE numer_ewidencyjny = ?"
      )
      .get(numer_ewidencyjny.trim());

    if (istnieje) {
      return NextResponse.json(
        { error: "Sprzet o tym numerze juz istnieje" },
        { status: 409 }
      );
    }

    const wynik = db.prepare(`
      INSERT INTO sprzet (
        nazwa, kategoria, numer_ewidencyjny,
        numer_seryjny, lokalizacja, stan,
        data_przegladu, uwagi
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      nazwa.trim(),
      kategoria.trim(),
      numer_ewidencyjny.trim(),
      numer_seryjny ?? null,
      lokalizacja.trim(),
      stan ?? "sprawny",
      data_przegladu ?? null,
      uwagi ?? null
    );

    const nowySprzet = db
      .prepare("SELECT * FROM sprzet WHERE id = ?")
      .get(wynik.lastInsertRowid);

    return NextResponse.json(nowySprzet, { status: 201 });

  } catch (error) {
    console.error("Blad dodawania sprzetu:", error);

    return NextResponse.json(
      { error: "Nie udalo sie dodac sprzetu" },
      { status: 500 }
    );
  }
}

