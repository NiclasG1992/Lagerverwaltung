import React, { useMemo, useRef } from "react";
import * as XLSX from "xlsx";
import { Item } from "../types";

export function Bestellliste({ items }:{ items: Item[] }) {
  const list = useMemo(() => items.filter(i => (i.bestand ?? 0) < (i.mindestbestand ?? 0)), [items]);
  const qtyRef = useRef<Record<string, number>>({});

  function setQty(id: string, v: number) { qtyRef.current[id] = v; }

  function exportXlsx() {
    const rows = list.map(i => ({
      Artikel: i.artikel ?? "", Name: i.name ?? "", Ort: i.ort ?? "",
      Bestand: i.bestand ?? 0, Mindestbestand: i.mindestbestand ?? 0,
      Bestellmenge: qtyRef.current[i.id] ?? Math.max((i.mindestbestand ?? 0) - (i.bestand ?? 0), 1)
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bestellliste");
    XLSX.writeFile(wb, "bestellliste.xlsx");
  }

  function print() {
    const win = window.open("", "_blank")!;
    const rows = list.map(i => {
      const qty = qtyRef.current[i.id] ?? Math.max((i.mindestbestand ?? 0) - (i.bestand ?? 0), 1);
      return `<tr><td>${i.artikel ?? ""}</td><td>${i.name ?? ""}</td>
      <td>${i.ort ?? ""}</td><td>${i.bestand ?? 0}</td>
      <td>${i.mindestbestand ?? 0}</td><td>${qty}</td></tr>`;
    }).join("");
    win.document.write(`<html><head><title>Bestellliste</title></head><body>
      <h1>Bestellliste</h1><table border="1" cellspacing="0" cellpadding="6">
      <tr><th>Artikel</th><th>Name</th><th>Ort</th><th>Bestand</th><th>Mindestbestand</th><th>Bestellmenge</th></tr>
      ${rows}</table></body></html>`);
    win.document.close(); win.print();
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Artikel unter Mindestbestand ({list.length})</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="p-2">Artikel</th><th className="p-2">Name</th><th className="p-2">Ort</th>
              <th className="p-2">Bestand</th><th className="p-2">Mindestbestand</th><th className="p-2">Bestellmenge</th>
            </tr>
          </thead>
          <tbody>
            {list.map(i => (
              <tr key={i.id} className="border-t border-slate-100">
                <td className="p-2">{i.artikel}</td>
                <td className="p-2">{i.name}</td>
                <td className="p-2">{i.ort}</td>
                <td className="p-2">{i.bestand}</td>
                <td className="p-2">{i.mindestbestand}</td>
                <td className="p-2">
                  <input type="number" min={1}
                    defaultValue={Math.max((i.mindestbestand ?? 0) - (i.bestand ?? 0), 1)}
                    onChange={(e)=>setQty(i.id, Number(e.target.value))}
                    className="input w-24" />
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td className="p-4 text-slate-500" colSpan={6}>Keine Artikel unter Mindestbestand 🎉</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        <button className="btn" onClick={exportXlsx}>Als Excel exportieren</button>
        <button className="btn-ghost" onClick={print}>Drucken</button>
      </div>
    </div>
  );
}
