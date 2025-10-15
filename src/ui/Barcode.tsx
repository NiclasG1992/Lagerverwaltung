import React, { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

export function Barcode({ value }: { value: string }) {
  const ref = useRef<SVGSVGElement | null>(null);
  useEffect(() => {
    if (!ref.current || !value?.trim()) return;
    try {
      const fmt = /^\d{13}$/.test(value) ? "ean13" : /^\d{8}$/.test(value) ? "ean8" : "CODE128";
      while (ref.current.firstChild) ref.current.removeChild(ref.current.firstChild);
      JsBarcode(ref.current as any, value, { format: fmt, displayValue: true });
    } catch (e) { console.error("Barcode render error:", e); }
  }, [value]);
  return <svg ref={ref} />;
}
