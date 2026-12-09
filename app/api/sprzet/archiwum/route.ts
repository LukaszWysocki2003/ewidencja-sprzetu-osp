
import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const sprzet = db
      .prepare(`
        SELECT *
        FROM sprzet
        WHERE zarchiwizowany = 1
        ORDER BY data_archiwizacji DESC, id DESC
      `)
      .all();

    return NextResponse.json(sprzet);
  } catch (error) {
    console.error("Blad pobierania archiwum:", error);

    return NextResponse.json(
      { error: "Nie udalo sie pobrac archiwum" },
      { status: 500 }
    );
  }
}
