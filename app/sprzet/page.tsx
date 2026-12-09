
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
};

export default function ListaSprzetu() {
  const [sprzet, setSprzet] = useState<Sprzet[]>([]);
  const [szukaj, setSzukaj] = useState("");
  const [stan, setStan] = useState("wszystkie");
  const [ladowanie, setLadowanie] = useState(true);
  const [blad, setBlad] = useState("");

  useEffect(() => {
    const kontroler = new AbortController();

    async function pobierzSprzet() {
      try {
        const odpowiedz = await fetch("/api/sprzet", {
          cache: "no-store",
          signal: kontroler.signal,
        });

        if (!odpowiedz.ok) {
          throw new Error("Blad pobierania danych");
        }

        const dane: Sprzet[] = await odpowiedz.json();
        if (!kontroler.signal.aborted) {
          setSprzet(dane);
        }
      } catch {
        if (!kontroler.signal.aborted) {
          setBlad("Nie udalo sie pobrac listy sprzetu.");
        }
      } finally {
        if (!kontroler.signal.aborted) {
          setLadowanie(false);
        }
      }
    }

    void pobierzSprzet();

    return () => kontroler.abort();
  }, []);

  const przefiltrowany = sprzet.filter((s) => {
    const tekst = szukaj.toLowerCase().trim();

    const pasujeTekst = [
      s.nazwa,
      s.kategoria,
      s.numer_ewidencyjny,
      s.lokalizacja,
    ].some((wartosc) =>
      wartosc.toLowerCase().includes(tekst)
    );

    const pasujeStan =
      stan === "wszystkie" || s.stan === stan;

    return pasujeTekst && pasujeStan;
  });

  return (
    <main className="min-vh-100 bg-light">
      <header className="bg-danger text-white py-4">
        <div className="container d-flex justify-content-between align-items-center gap-3">
          <div>
            <h1 className="h3 fw-bold mb-1">
              Ewidencja sprzętu OSP
            </h1>
            <p className="mb-0">
              Lista wyposażenia jednostki
            </p>
          </div>

          <Link href="/" className="btn btn-outline-light">
            Panel główny
          </Link>
        </div>
      </header>

      <div className="container py-5">
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            
<div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
  <h2 className="h4 mb-0">
    Lista sprzętu
  </h2>

  <Link
    href="/sprzet/nowy"
    className="btn btn-danger"
  >
    + Dodaj sprzęt
  </Link>
</div>


            <div className="row g-3 mb-4">
              <div className="col-md-8">
                <label htmlFor="szukaj" className="form-label">
                  Wyszukaj sprzęt
                </label>

                <input
                  id="szukaj"
                  type="search"
                  className="form-control"
                  placeholder="Nazwa, numer, kategoria lub lokalizacja..."
                  value={szukaj}
                  onChange={(e) => setSzukaj(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="stan" className="form-label">
                  Stan techniczny
                </label>

                <select
                  id="stan"
                  className="form-select"
                  value={stan}
                  onChange={(e) => setStan(e.target.value)}
                >
                  <option value="wszystkie">Wszystkie</option>
                  <option value="sprawny">Sprawne</option>
                  <option value="uszkodzony">Uszkodzone</option>
                  <option value="wycofany">Wycofane</option>
                </select>
              </div>
            </div>

            {ladowanie ? (
              <div className="alert alert-info">
                Ładowanie sprzętu...
              </div>
            ) : blad ? (
              <div className="alert alert-danger" role="alert">
                {blad}
              </div>
            ) : (
              <>
                <p className="text-secondary">
                  Znaleziono urządzeń: {przefiltrowany.length}
                </p>

                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Nazwa</th>
                        <th>Kategoria</th>
                        <th>Numer ewidencyjny</th>
                        <th>Lokalizacja</th>
                        <th>Stan</th>
                        <th>Akcje</th>
                      </tr>
                    </thead>

                    <tbody>
                      
{przefiltrowany.map((s) => (
  <tr key={s.id}>
    <td>{s.nazwa}</td>
    <td>{s.kategoria}</td>
    <td>{s.numer_ewidencyjny}</td>
    <td>{s.lokalizacja}</td>

    <td>
      <span
        className={`badge text-bg-${
          s.stan === "sprawny"
            ? "success"
            : s.stan === "uszkodzony"
            ? "danger"
            : "secondary"
        }`}
      >
        {s.stan}
      </span>
    </td>

    <td>
      <Link
        href={`/sprzet/${s.id}`}
        className="btn btn-sm btn-outline-primary"
      >
        Szczegóły
      </Link>
    </td>
  </tr>
))}


                      {przefiltrowany.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="text-center p-4"
                          >
                            Nie znaleziono sprzętu.
                          </td>
                        </tr>
                      )}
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
