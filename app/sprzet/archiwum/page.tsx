
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Sprzet = {
  id: number;
  nazwa: string;
  kategoria: string;
  numer_ewidencyjny: string;
  lokalizacja: string;
  stan: string;
  data_archiwizacji: string | null;
  powod_archiwizacji: string | null;
};

export default function ArchiwumSprzetu() {
  const [sprzet, setSprzet] = useState<Sprzet[]>([]);
  const [ladowanie, setLadowanie] = useState(true);
  const [blad, setBlad] = useState("");
  const [przywracanyId, setPrzywracanyId] =
    useState<number | null>(null);

  useEffect(() => {
    async function pobierzArchiwum() {
      try {
        const odpowiedz = await fetch(
          "/api/sprzet/archiwum",
          { cache: "no-store" }
        );

        if (!odpowiedz.ok) {
          throw new Error("Nie udalo sie pobrac archiwum");
        }

        const dane: Sprzet[] = await odpowiedz.json();
        setSprzet(dane);
      } catch {
        setBlad("Nie udalo sie zaladowac archiwum.");
      } finally {
        setLadowanie(false);
      }
    }

    void pobierzArchiwum();
  }, []);

  async function przywrocSprzet(id: number) {
    if (!window.confirm("Czy przywrocic sprzet do ewidencji?")) {
      return;
    }

    setPrzywracanyId(id);
    setBlad("");

    try {
      const odpowiedz = await fetch(`/api/sprzet/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ akcja: "przywroc" }),
      });

      if (!odpowiedz.ok) {
        throw new Error("Blad przywracania");
      }

      setSprzet((poprzednie) =>
        poprzednie.filter((element) => element.id !== id)
      );
    } catch {
      setBlad("Nie udalo sie przywrocic sprzetu.");
    } finally {
      setPrzywracanyId(null);
    }
  }

  return (
    <main className="min-vh-100 bg-light">
      <header className="bg-danger text-white py-4">
        <div className="container d-flex justify-content-between align-items-center">
          <div>
            <h1 className="h3 fw-bold">
              Archiwum sprzętu OSP
            </h1>
            <p className="mb-0">
              Ewidencja zarchiwizowanego wyposażenia
            </p>
          </div>

          <Link
            href="/sprzet"
            className="btn btn-outline-light"
          >
            Powrót do listy
          </Link>
        </div>
      </header>

      <div className="container py-5">
        <div className="card shadow-sm border-0">
          <div className="card-body p-4">
            <h2 className="h4 mb-4">
              Zarchiwizowane urządzenia
            </h2>

            {blad && (
              <div className="alert alert-danger">
                {blad}
              </div>
            )}

            {ladowanie ? (
              <p>Ładowanie archiwum...</p>
            ) : sprzet.length === 0 ? (
              <div className="alert alert-info mb-0">
                Archiwum jest puste. Brak zarchiwizowanych
                urządzeń.
              </div>
            ) : (
              <>
                <p className="text-muted">
                  Liczba urządzeń w archiwum: {sprzet.length}
                </p>

                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Nazwa</th>
                        <th>Numer ewidencyjny</th>
                        <th>Data archiwizacji</th>
                        <th>Powód</th>
                        <th>Akcje</th>
                      </tr>
                    </thead>

                    <tbody>
                      {sprzet.map((element) => (
                        <tr key={element.id}>
                          <td>{element.nazwa}</td>
                          <td>{element.numer_ewidencyjny}</td>
                          <td>
                            {element.data_archiwizacji ?? "Brak"}
                          </td>
                          <td>
                            {element.powod_archiwizacji ?? "Brak"}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              disabled={przywracanyId !== null}
                              onClick={() =>
                                void przywrocSprzet(element.id)
                              }
                            >
                              {przywracanyId === element.id
                                ? "Przywracanie..."
                                : "Przywróć"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
