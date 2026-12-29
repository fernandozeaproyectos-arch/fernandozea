import { useSyncExternalStore } from "react";

/**
 * Moneda en la que se destacan los precios (pesos o dólares). Recuerda la elección en el navegador
 * y, si la persona nunca eligió, muestra dólares a quien visita desde Estados Unidos (por su zona
 * horaria). En el servidor siempre son pesos; el cambio ocurre al cargar la página.
 */
export type Currency = "mxn" | "usd";

const STORAGE_KEY = "academia:moneda";
const EVENT = "academia:moneda";

function usVisitor() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    return (
      /^America\/(New_York|Detroit|Chicago|Denver|Phoenix|Boise|Los_Angeles|Anchorage|Juneau|Sitka|Nome|Adak|Menominee|Indiana\/|Kentucky\/|North_Dakota\/)/.test(
        zone,
      ) || zone === "Pacific/Honolulu"
    );
  } catch {
    return false;
  }
}

function read(): Currency {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "mxn" || saved === "usd") return saved;
  } catch {
    // Sin almacenamiento disponible: se usa la detección.
  }
  return usVisitor() ? "usd" : "mxn";
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useCurrency(): [Currency, (next: Currency) => void] {
  const currency = useSyncExternalStore(subscribe, read, () => "mxn" as Currency);
  const set = (next: Currency) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Sin almacenamiento: la elección dura mientras la página esté abierta.
    }
    window.dispatchEvent(new Event(EVENT));
  };
  return [currency, set];
}
