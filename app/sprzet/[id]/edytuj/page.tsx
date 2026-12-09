
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Sprzet = {
  id: number;
  nazwa: string;
  kategoria: string;
  numer_ewidencyjny: string;
  numer_seryjny: string | null;
  lokalizacja: string;
  stan: string;
  data_przegladu: string | null;
  uwagi: string | null;
};

function FormularzEdycji() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [sprzet, setSprzet] = useState<Sprzet | null>(null);
  const [ladowanie, setLadowanie] = useState(true);
  const [zapisywanie, setZapisywanie] = useState(false);
  const [blad, setBlad] = useState("");

  useEffect(() => {
    const kontroler = new AbortController();

    async function pobierz() {
      try {
        const odpowiedz = await fetch(`/api/sprzet/${id}`, {
          cache: "no-store",
          signal: kontroler.signal,
        });

        if (!odpowiedz.ok) {
          throw new Error(
            odpowiedz.status === 404
              ? "Nie znaleziono sprzętu."
              : "Nie udało się pobrać danych."
          );
        }

        const dane: Sprzet = await odpowiedz.json();

        if (!kontroler.signal.aborted) {
          setSprzet(dane);
        }
      } catch (error) {
        if (!kontroler.signal.aborted) {
          setBlad(
            error instanceof Error
              ? error.message
              : "Błąd pobierania danych."
          );
        }
      } finally {
        if (!kontroler.signal.aborted) {
          setLadowanie(false);
        }
      }
    }

    void pobierz();

    return () => kontroler.abort();
  }, [id]);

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
      const odpowiedz = await fetch(`/api/sprzet/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dane),
      });

      const wynik = await odpowiedz.json();

      if (!odpowiedz.ok) {
        setBlad(wynik.error || "Nie udało się zapisać zmian.");
        return;
      }

      router.push(`/sprzet/${id}`);
    } catch {
      setBlad("Błąd połączenia z serwerem.");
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
          <p className="mb-0">Edycja wyposażenia jednostki</p>
        </div>
      </header>

      <div className="container py-5">
        <Link
          href={`/sprzet/${id}`}
          className="btn btn-outline-secondary mb-4"
        >
          Powrót do szczegółów
        </Link>

        {ladowanie ? (
          <div className="alert alert-info">
            Ładowanie danych sprzętu...
          </div>
        ) : (
          <>
            {blad && (
              <div className="alert alert-danger" role="alert">
                {blad}
              </div>
            )}

            {sprzet && (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <h2 className="h4 mb-4">
                    Edycja: {sprzet.nazwa}
                  </h2>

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
                          defaultValue={sprzet.nazwa}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="kategoria" className="form-label">
                          Kategoria *
                        </label>
                        <input
                          id="kategoria"
                          name="kategoria"
                          className="form-control"
                          defaultValue={sprzet.kategoria}
                          required
                        />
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
                          defaultValue={sprzet.numer_ewidencyjny}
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
                          defaultValue={sprzet.numer_seryjny ?? ""}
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
                          defaultValue={sprzet.lokalizacja}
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
                          defaultValue={sprzet.stan}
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
                          defaultValue={sprzet.data_przegladu ?? ""}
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
                          defaultValue={sprzet.uwagi ?? ""}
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
                          : "Zapisz zmiany"}
                      </button>

                      <Link
                        href={`/sprzet/${id}`}
                        className="btn btn-outline-secondary"
                      >
                        Anuluj
                      </Link>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function StronaEdycji() {
  return (
    <Suspense
      fallback={
        <div className="container py-5">
          Ładowanie formularza...
        </div>
      }
    >
      <FormularzEdycji />
    </Suspense>
  );
}
