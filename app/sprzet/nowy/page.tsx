
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NowySprzet() {
  const router = useRouter();
  const [zapisywanie, setZapisywanie] = useState(false);
  const [blad, setBlad] = useState("");

  async function zapisz(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setZapisywanie(true);
    setBlad("");

    const formularz = new FormData(e.currentTarget);

    const pole = (nazwa: string) =>
      String(formularz.get(nazwa) ?? "").trim();

    const dane = {
      nazwa: pole("nazwa"),
      kategoria: pole("kategoria"),
      numer_ewidencyjny: pole("numer_ewidencyjny"),
      numer_seryjny: pole("numer_seryjny") || null,
      lokalizacja: pole("lokalizacja"),
      stan: pole("stan"),
      data_przegladu: pole("data_przegladu") || null,
      uwagi: pole("uwagi") || null,
    };

    try {
      const odpowiedz = await fetch("/api/sprzet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dane),
      });

      const wynik = await odpowiedz.json();

      if (!odpowiedz.ok) {
        setBlad(wynik.error || "Nie udalo sie dodac sprzetu.");
        return;
      }

      router.push("/sprzet");
    } catch {
      setBlad("Blad polaczenia z serwerem.");
    } finally {
      setZapisywanie(false);
    }
  }

  return (
    <main className="min-vh-100 bg-light">
      <header className="bg-danger text-white py-4">
        <div className="container">
          <h1 className="h3 fw-bold mb-1">
            Ewidencja sprzętu OSP
          </h1>
          <p className="mb-0">
            Rejestracja nowego wyposażenia
          </p>
        </div>
      </header>

      <div className="container py-5">
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <h2 className="h4 mb-4">
              Dodawanie sprzętu
            </h2>

            {blad && (
              <div className="alert alert-danger" role="alert">
                {blad}
              </div>
            )}

            <form onSubmit={zapisz}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="nazwa" className="form-label">
                    Nazwa sprzętu *
                  </label>
                  <input
                    id="nazwa"
                    name="nazwa"
                    className="form-control"
                    placeholder="Np. Motopompa"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="kategoria" className="form-label">
                    Kategoria *
                  </label>
                  <select
                    id="kategoria"
                    name="kategoria"
                    className="form-select"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Wybierz kategorię
                    </option>
                    <option value="Sprzet gasniczy">
                      Sprzęt gaśniczy
                    </option>
                    <option value="Sprzet ratowniczy">
                      Sprzęt ratowniczy
                    </option>
                    <option value="Sprzet ochronny">
                      Sprzęt ochronny
                    </option>
                    <option value="Sprzet elektryczny">
                      Sprzęt elektryczny
                    </option>
                    <option value="Oswietlenie">
                      Oświetlenie
                    </option>
                    <option value="Inny">
                      Inny
                    </option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="numer_ewidencyjny"
                    className="form-label"
                  >
                    Numer ewidencyjny *
                  </label>
                  <input
                    id="numer_ewidencyjny"
                    name="numer_ewidencyjny"
                    className="form-control"
                    placeholder="Np. OSP-002"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="numer_seryjny"
                    className="form-label"
                  >
                    Numer seryjny
                  </label>
                  <input
                    id="numer_seryjny"
                    name="numer_seryjny"
                    className="form-control"
                  />
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="lokalizacja"
                    className="form-label"
                  >
                    Lokalizacja *
                  </label>
                  <input
                    id="lokalizacja"
                    name="lokalizacja"
                    className="form-control"
                    placeholder="Np. Magazyn OSP"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="stan" className="form-label">
                    Stan techniczny *
                  </label>
                  <select
                    id="stan"
                    name="stan"
                    className="form-select"
                    defaultValue="sprawny"
                    required
                  >
                    <option value="sprawny">Sprawny</option>
                    <option value="uszkodzony">Uszkodzony</option>
                    <option value="wycofany">Wycofany</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="data_przegladu"
                    className="form-label"
                  >
                    Data przeglądu
                  </label>
                  <input
                    id="data_przegladu"
                    name="data_przegladu"
                    type="date"
                    className="form-control"
                  />
                </div>

                <div className="col-12">
                  <label htmlFor="uwagi" className="form-label">
                    Uwagi
                  </label>
                  <textarea
                    id="uwagi"
                    name="uwagi"
                    className="form-control"
                    rows={3}
                    placeholder="Dodatkowe informacje o sprzęcie..."
                  />
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={zapisywanie}
                >
                  {zapisywanie
                    ? "Zapisywanie..."
                    : "Zapisz sprzęt"}
                </button>

                <Link
                  href="/sprzet"
                  className="btn btn-outline-secondary"
                >
                  Anuluj
                </Link>
              </div>
            </form>

            <p className="text-secondary small mt-3 mb-0">
              * Pola wymagane
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
