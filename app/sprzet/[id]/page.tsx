
"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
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
  data_dodania: string;
};

function SzczegolySprzetu() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  
  const [trwaUsuwanie, setTrwaUsuwanie] = useState(false);
  const [trwaArchiwizacja, setTrwaArchiwizacja] = useState(false);
  const [sprzet, setSprzet] = useState<Sprzet | null>(null);
  const [ladowanie, setLadowanie] = useState(true);
  const [blad, setBlad] = useState("");
  const [usuwanie, setUsuwanie] = useState(false);
  const [bladUsuwania, setBladUsuwania] = useState("");


async function usunSprzetNaStale() {
  if (!sprzet || trwaUsuwanie) return;

  const potwierdzenie = window.confirm(
    "Czy na pewno chcesz trwale usunąć ten sprzęt?"
  );

  if (!potwierdzenie) return;

  setTrwaUsuwanie(true);

  try {
    const odpowiedz = await fetch(
      `/api/sprzet/${sprzet.id}`,
      { method: "DELETE" }
    );

    if (!odpowiedz.ok) {
      throw new Error("Nie udało się usunąć sprzętu.");
    }

    window.location.assign("/sprzet");
  } catch (error) {
    window.alert(
      error instanceof Error
        ? error.message
        : "Wystąpił błąd usuwania."
    );
  } finally {
    setTrwaUsuwanie(false);
  }
}


async function archiwizujSprzet() {
  if (!sprzet || trwaArchiwizacja) return;

  const powod = window.prompt(
    "Podaj powód archiwizacji sprzętu:"
  );

  if (powod === null) return;

  if (!powod.trim()) {
    window.alert("Powód archiwizacji jest wymagany.");
    return;
  }

  if (powod.trim().length > 500) {
    window.alert("Powód może mieć maksymalnie 500 znaków.");
    return;
  }

  setTrwaArchiwizacja(true);

  try {
    const odpowiedz = await fetch(
      `/api/sprzet/${sprzet.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          akcja: "archiwizuj",
          powod: powod.trim(),
        }),
      }
    );

    const dane = await odpowiedz.json();

    if (!odpowiedz.ok) {
      throw new Error(
        dane.error || "Nie udało się zarchiwizować sprzętu."
      );
    }

    window.location.assign("/sprzet/archiwum");
  } catch (error) {
    window.alert(
      error instanceof Error
        ? error.message
        : "Wystąpił błąd archiwizacji."
    );
  } finally {
    setTrwaArchiwizacja(false);
  }
}


  useEffect(() => {
    const kontroler = new AbortController();

    async function pobierzSprzet() {
      setLadowanie(true);
      setBlad("");
      setSprzet(null);

      try {
        const odpowiedz = await fetch(`/api/sprzet/${id}`, {
          cache: "no-store",
          signal: kontroler.signal,
        });

        if (odpowiedz.status === 404) {
          throw new Error("Nie znaleziono sprzetu.");
        }

        if (!odpowiedz.ok) {
          throw new Error("Nie udalo sie pobrac danych.");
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
              : "Blad pobierania danych."
          );
        }
      } finally {
        if (!kontroler.signal.aborted) {
          setLadowanie(false);
        }
      }
    }

    void pobierzSprzet();

    return () => kontroler.abort();
  }, [id]);



async function usunSprzet() {
  if (!sprzet || usuwanie) return;

  setBladUsuwania("");

  const potwierdzenie = window.prompt(
    `UWAGA! Trwałe usunięcie sprzętu.\n\n` +
    `Nazwa: ${sprzet.nazwa}\n` +
    `Numer: ${sprzet.numer_ewidencyjny}\n\n` +
    `Aby potwierdzić usunięcie, wpisz dokładnie numer ewidencyjny:`
  );

  if (potwierdzenie === null) return;

  if (potwierdzenie.trim() !== sprzet.numer_ewidencyjny) {
    setBladUsuwania(
      "Nieprawidłowy numer ewidencyjny. Sprzęt nie został usunięty."
    );
    return;
  }

  setUsuwanie(true);

  try {
    const odpowiedz = await fetch(
      `/api/sprzet/${id}`,
      { method: "DELETE" }
    );

    if (!odpowiedz.ok) {
      throw new Error("Nie udało się usunąć sprzętu.");
    }

    router.replace("/sprzet");
  } catch (error) {
    setBladUsuwania(
      error instanceof Error
        ? error.message
        : "Błąd podczas usuwania sprzętu."
    );
  } finally {
    setUsuwanie(false);
  }
}


  const kolorStanu =
    sprzet?.stan === "sprawny"
      ? "success"
      : sprzet?.stan === "uszkodzony"
      ? "danger"
      : "secondary";

  return (
    <main className="min-vh-100 bg-light">
      <header className="bg-danger text-white py-4">
        <div className="container">
          <h1 className="h3 fw-bold mb-1">
            Ewidencja sprzętu OSP
          </h1>
          <p className="mb-0">
            Szczegółowe informacje o wyposażeniu
          </p>
        </div>
      </header>

      <div className="container py-5">
        

<div className="d-flex flex-wrap gap-2 mb-4">
  <Link
    href="/sprzet"
    className="btn btn-outline-secondary"
  >
    Powrót do listy
  </Link>

  <Link
    href={`/sprzet/${id}/edytuj`}
    className="btn btn-danger"
  >
    Edytuj sprzęt
  </Link>

  
<button
  type="button"
  className="btn btn-outline-danger"
  onClick={() => void archiwizujSprzet()}
  disabled={trwaArchiwizacja}
>
  {trwaArchiwizacja
    ? "Archiwizowanie..."
    : "Archiwizuj sprzęt"}
</button>

<button
  type="button"
  className="btn btn-danger"
  onClick={() => void usunSprzetNaStale()}
  disabled={trwaUsuwanie}
>
  {trwaUsuwanie ? "Usuwanie..." : "Usuń sprzęt"}
</button>


</div>

{bladUsuwania && (
  <div className="alert alert-danger" role="alert">
    {bladUsuwania}
  </div>
)}



        {ladowanie ? (
          <div className="alert alert-info">
            Ładowanie danych sprzętu...
          </div>
        ) : blad ? (
          <div className="alert alert-danger" role="alert">
            {blad}
          </div>
        ) : sprzet ? (
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <h2 className="h4 mb-1">
                    {sprzet.nazwa}
                  </h2>
                  <p className="text-secondary mb-0">
                    {sprzet.numer_ewidencyjny}
                  </p>
                </div>

                <span className={`badge text-bg-${kolorStanu} fs-6`}>
                  {sprzet.stan}
                </span>
              </div>
            </div>

            <div className="card-body p-4">
              <h3 className="h5 mb-4">
                Dane urządzenia
              </h3>

              <div className="row g-4">
                {[
                  ["ID sprzętu", String(sprzet.id)],
                  ["Nazwa", sprzet.nazwa],
                  ["Kategoria", sprzet.kategoria],
                  ["Numer ewidencyjny", sprzet.numer_ewidencyjny],
                  ["Numer seryjny", sprzet.numer_seryjny || "Brak"],
                  ["Lokalizacja", sprzet.lokalizacja],
                  ["Stan techniczny", sprzet.stan],
                  ["Data przeglądu", sprzet.data_przegladu || "Brak"],
                  ["Data dodania", sprzet.data_dodania],
                ].map(([etykieta, wartosc]) => (
                  <div className="col-md-6" key={etykieta}>
                    <div className="border-bottom pb-3">
                      <p className="text-secondary small mb-1">
                        {etykieta}
                      </p>
                      <p className="fw-semibold mb-0">
                        {wartosc}
                      </p>
                    </div>
                  </div>
                ))}

                <div className="col-12">
                  <div className="border-bottom pb-3">
                    <p className="text-secondary small mb-1">
                      Uwagi
                    </p>
                    <p className="fw-semibold mb-0">
                      {sprzet.uwagi || "Brak uwag"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default function StronaSzczegolow() {
  return (
    <Suspense
      fallback={
        <div className="container py-5">
          <div className="alert alert-info">
            Ładowanie strony sprzętu...
          </div>
        </div>
      }
    >
      <SzczegolySprzetu />
    </Suspense>
  );
}
