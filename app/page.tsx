
"use client";

import { useEffect, useState } from "react";

type Sprzet = {
  id: number;
  nazwa: string;
  kategoria: string;
  numer_ewidencyjny: string;
  lokalizacja: string;
  stan: string;
};

export default function Home() {
  const [sprzet, setSprzet] = useState<Sprzet[]>([]);
  const [ladowanie, setLadowanie] = useState(true);
  const [blad, setBlad] = useState("");

  useEffect(() => {
    const kontroler = new AbortController();

    fetch("/api/sprzet", {
      cache: "no-store",
      signal: kontroler.signal,
    })
      .then((odpowiedz) => {
        if (!odpowiedz.ok) {
          throw new Error("Blad pobierania danych");
        }
        return odpowiedz.json();
      })
      .then((dane: Sprzet[]) => {
        setSprzet(dane);
      })
      .catch(() => {
        if (!kontroler.signal.aborted) {
          setBlad("Nie udalo sie pobrac danych sprzetu.");
        }
      })
      .finally(() => {
        if (!kontroler.signal.aborted) {
          setLadowanie(false);
        }
      });

    return () => kontroler.abort();
  }, []);

  const sprawny = sprzet.filter(
    (s) => s.stan === "sprawny"
  ).length;

  const uszkodzony = sprzet.filter(
    (s) => s.stan === "uszkodzony"
  ).length;

  const wycofany = sprzet.filter(
    (s) => s.stan === "wycofany"
  ).length;

  const statystyki = [
    { nazwa: "Wszystkie urządzenia", liczba: sprzet.length, kolor: "primary" },
    { nazwa: "Sprawne", liczba: sprawny, kolor: "success" },
    { nazwa: "Uszkodzone", liczba: uszkodzony, kolor: "danger" },
    { nazwa: "Wycofane", liczba: wycofany, kolor: "secondary" },
  ];

  return (
    <main className="min-vh-100 bg-light">
      <header className="bg-danger text-white py-4 shadow-sm">
        <div className="container">
          <h1 className="h3 fw-bold mb-1">
            System ewidencji sprzętu OSP
          </h1>
          <p className="mb-0">
            Panel zarządzania wyposażeniem jednostki
          </p>
        </div>
      </header>

      <div className="container py-5">
        <h2 className="h4 mb-4">Panel główny</h2>

        {blad && (
          <div className="alert alert-danger" role="alert">
            {blad}
          </div>
        )}

        {ladowanie ? (
          <div className="alert alert-info">
            Ładowanie danych...
          </div>
        ) : !blad && (
          <>
            <div className="row g-4 mb-5">
              {statystyki.map((element) => (
                <div className="col-12 col-sm-6 col-lg-3" key={element.nazwa}>
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-4">
                      <p className="text-secondary mb-2">
                        {element.nazwa}
                      </p>
                      <h3 className={`display-5 fw-bold text-${element.kolor} mb-0`}>
                        {element.liczba}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white p-4">
                <h3 className="h5 mb-0">
                  Ewidencja wyposażenia
                </h3>
              </div>

              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th className="p-3">Nazwa</th>
                        <th className="p-3">Numer ewidencyjny</th>
                        <th className="p-3">Lokalizacja</th>
                        <th className="p-3">Stan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sprzet.map((s) => (
                        <tr key={s.id}>
                          <td className="p-3">{s.nazwa}</td>
                          <td className="p-3">{s.numer_ewidencyjny}</td>
                          <td className="p-3">{s.lokalizacja}</td>
                          <td className="p-3">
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
                        </tr>
                      ))}
                      {sprzet.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-4 text-center">
                            Brak sprzętu w ewidencji.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
