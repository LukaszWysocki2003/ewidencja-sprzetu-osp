
import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const numerId = Number(id);

    if (
      !/^[1-9]\d*$/.test(id) ||
      !Number.isSafeInteger(numerId)
    ) {
      return NextResponse.json(
        { error: "Niepoprawne ID sprzetu" },
        { status: 400 }
      );
    }

    const sprzet = db
      .prepare("SELECT * FROM sprzet WHERE id = ?")
      .get(numerId);

    if (!sprzet) {
      return NextResponse.json(
        { error: "Nie znaleziono sprzetu" },
        { status: 404 }
      );
    }

    return NextResponse.json(sprzet);
  } catch (error) {
    console.error("Blad pobierania sprzetu:", error);

    return NextResponse.json(
      { error: "Blad serwera" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numerId = Number(id);

  if (
    !/^[1-9]\d*$/.test(id) ||
    !Number.isSafeInteger(numerId)
  ) {
    return NextResponse.json(
      { error: "Niepoprawne ID sprzetu" },
      { status: 400 }
    );
  }

  let dane: unknown;

  try {
    dane = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Niepoprawny format JSON" },
      { status: 400 }
    );
  }

  if (!dane || typeof dane !== "object" || Array.isArray(dane)) {
    return NextResponse.json(
      { error: "Niepoprawne dane" },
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
  } = dane as Record<string, unknown>;

  if (
    typeof nazwa !== "string" || !nazwa.trim() ||
    typeof kategoria !== "string" || !kategoria.trim() ||
    typeof numer_ewidencyjny !== "string" ||
    !numer_ewidencyjny.trim() ||
    typeof lokalizacja !== "string" || !lokalizacja.trim()
  ) {
    return NextResponse.json(
      { error: "Wypelnij wymagane pola" },
      { status: 400 }
    );
  }

  if (
    typeof stan !== "string" ||
    !["sprawny", "uszkodzony", "wycofany"].includes(stan)
  ) {
    return NextResponse.json(
      { error: "Niepoprawny stan sprzetu" },
      { status: 400 }
    );
  }

  if (
    [numer_seryjny, data_przegladu, uwagi].some(
      (wartosc) => wartosc != null &&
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

  try {
    const istnieje = db
      .prepare("SELECT id FROM sprzet WHERE id = ?")
      .get(numerId);

    if (!istnieje) {
      return NextResponse.json(
        { error: "Nie znaleziono sprzetu" },
        { status: 404 }
      );
    }

    const duplikat = db.prepare(
      "SELECT id FROM sprzet WHERE numer_ewidencyjny = ? AND id != ?"
    ).get(numer_ewidencyjny.trim(), numerId);

    if (duplikat) {
      return NextResponse.json(
        { error: "Numer ewidencyjny jest juz zajety" },
        { status: 409 }
      );
    }

    db.prepare(`
      UPDATE sprzet SET
        nazwa = ?,
        kategoria = ?,
        numer_ewidencyjny = ?,
        numer_seryjny = ?,
        lokalizacja = ?,
        stan = ?,
        data_przegladu = ?,
        uwagi = ?
      WHERE id = ?
    `).run(
      nazwa.trim(),
      kategoria.trim(),
      numer_ewidencyjny.trim(),
      typeof numer_seryjny === "string" ? numer_seryjny : null,
      lokalizacja.trim(),
      stan,
      typeof data_przegladu === "string" && data_przegladu.trim()
        ? data_przegladu.trim() : null,
      typeof uwagi === "string" ? uwagi : null,
      numerId
    );

    const sprzet = db
      .prepare("SELECT * FROM sprzet WHERE id = ?")
      .get(numerId);

    return NextResponse.json(sprzet);

  } catch (error) {
    console.error("Blad edycji sprzetu:", error);

    return NextResponse.json(
      { error: "Nie udalo sie edytowac sprzetu" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const numerId = Number(id);

    if (
      !/^[1-9]\d*$/.test(id) ||
      !Number.isSafeInteger(numerId)
    ) {
      return NextResponse.json(
        { error: "Niepoprawne ID sprzetu" },
        { status: 400 }
      );
    }

    const wynik = db
      .prepare("DELETE FROM sprzet WHERE id = ?")
      .run(numerId);

    if (wynik.changes === 0) {
      return NextResponse.json(
        { error: "Nie znaleziono sprzetu" },
        { status: 404 }
      );
    }

    return new Response(null, { status: 204 });

  } catch (error) {
    console.error("Blad usuwania sprzetu:", error);

    return NextResponse.json(
      { error: "Nie udalo sie usunac sprzetu" },
      { status: 500 }
    );
  }
}
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numerId = Number(id);

  if (!Number.isSafeInteger(numerId) || numerId <= 0) {
    return Response.json(
      { error: "Nieprawidlowe ID sprzetu" },
      { status: 400 }
    );
  }

  let dane: unknown;

  try {
    dane = await request.json();
  } catch {
    return Response.json(
      { error: "Nieprawidlowe dane JSON" },
      { status: 400 }
    );
  }

  if (
    typeof dane !== "object" ||
    dane === null ||
    Array.isArray(dane)
  ) {
    return Response.json(
      { error: "Nieprawidlowe dane" },
      { status: 400 }
    );
  }

  const { akcja, powod } = dane as {
    akcja?: unknown;
    powod?: unknown;
  };

  if (akcja !== "archiwizuj" && akcja !== "przywroc") {
    return Response.json(
      { error: "Nieznana akcja" },
      { status: 400 }
    );
  }

  try {
    const sprzet = db
      .prepare(
        "SELECT id, zarchiwizowany FROM sprzet WHERE id = ?"
      )
      .get(numerId) as
        | { id: number; zarchiwizowany: number }
        | undefined;

    if (!sprzet) {
      return Response.json(
        { error: "Nie znaleziono sprzetu" },
        { status: 404 }
      );
    }

    if (akcja === "archiwizuj") {
      if (sprzet.zarchiwizowany === 1) {
        return Response.json(
          { error: "Sprzet jest juz w archiwum" },
          { status: 409 }
        );
      }

      if (
        typeof powod !== "string" ||
        !powod.trim() ||
        powod.trim().length > 500
      ) {
        return Response.json(
          { error: "Podaj powod archiwizacji (maks. 500 znakow)" },
          { status: 400 }
        );
      }

      db.prepare(`
        UPDATE sprzet
        SET zarchiwizowany = 1,
            data_archiwizacji = CURRENT_TIMESTAMP,
            powod_archiwizacji = ?
        WHERE id = ?
      `).run(powod.trim(), numerId);
    } else {
      if (sprzet.zarchiwizowany === 0) {
        return Response.json(
          { error: "Sprzet nie jest w archiwum" },
          { status: 409 }
        );
      }

      db.prepare(`
        UPDATE sprzet
        SET zarchiwizowany = 0,
            data_archiwizacji = NULL,
            powod_archiwizacji = NULL
        WHERE id = ?
      `).run(numerId);
    }

    const wynik = db
      .prepare("SELECT * FROM sprzet WHERE id = ?")
      .get(numerId);

    return Response.json(wynik);
  } catch (error) {
    console.error("Blad archiwizacji sprzetu:", error);

    return Response.json(
      { error: "Blad serwera" },
      { status: 500 }
    );
  }
}
