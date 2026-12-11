"use client";

import { useActionState, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { savePartners, type FormState } from "@/app/admin/actions";
import { SubmitButton } from "./buttons";
import { btnGhost, card, field, label } from "./ui";

type PartnerRow = { id: number; name: string };

const iconButton = "grid size-9 shrink-0 place-items-center rounded-md border border-line bg-card text-muted transition hover:border-accent/40 hover:text-accent disabled:cursor-not-allowed disabled:opacity-30";

export function PartnersForm({ partners }: { partners: string[] }) {
  const [state, action] = useActionState<FormState, FormData>(savePartners, {});
  const [rows, setRows] = useState<PartnerRow[]>(() => partners.map((name, id) => ({ id, name })));
  const [edited, setEdited] = useState(false);
  const nextId = useRef(partners.length);
  const inputRefs = useRef(new Map<number, HTMLInputElement>());
  const names = rows.map((row) => row.name.trim()).filter(Boolean);

  function addPartner() {
    if (rows.length >= 50) return;
    const id = nextId.current++;
    setRows((current) => [...current, { id, name: "" }]);
    setEdited(true);
    requestAnimationFrame(() => inputRefs.current.get(id)?.focus());
  }

  function updatePartner(id: number, name: string) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, name } : row)));
    setEdited(true);
  }

  function removePartner(id: number) {
    setRows((current) => current.filter((row) => row.id !== id));
    setEdited(true);
  }

  function movePartner(index: number, direction: -1 | 1) {
    setRows((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setEdited(true);
  }

  return (
    <form action={action} onSubmit={() => setEdited(false)}>
      <input type="hidden" name="partners" value={names.join("\n")} />

      {state.error && !edited && (
        <p role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && !edited && (
        <p role="status" className="mb-5 rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {state.message}
        </p>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)]">
        <section className={`${card} overflow-hidden`} aria-labelledby="partners-list-title">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-5 sm:px-6">
            <div>
              <p className="eyebrow text-accent">RO&apos;YXAT TAHRIRI</p>
              <h2 id="partners-list-title" className="mt-1 text-base font-semibold tracking-tight">Saytda ko&apos;rinadigan hamkorlar</h2>
              <p className="mt-1 text-[13px] text-muted">Nomlarni shu ro&apos;yxatda qo&apos;shing va tartiblang.</p>
            </div>
            <span className="rounded-sm bg-sunk px-2.5 py-1 text-xs font-semibold text-ink/70">
              {names.length} / 50 ta
            </span>
          </div>

          {rows.length > 0 ? (
            <ol className="divide-y divide-line" aria-label="Hamkorlar tartibi">
              {rows.map((row, index) => (
                <li key={row.id} className="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[2.25rem_minmax(0,1fr)_auto] sm:px-5">
                  <span className="grid size-8 place-items-center rounded-md bg-paper text-xs font-semibold tabular-nums text-muted" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <label className={label}>
                    <span className="sr-only">{index + 1}-hamkor nomi</span>
                    <input
                      ref={(input) => {
                        if (input) inputRefs.current.set(row.id, input);
                        else inputRefs.current.delete(row.id);
                      }}
                      value={row.name}
                      onChange={(event) => updatePartner(row.id, event.target.value)}
                      maxLength={100}
                      placeholder="Masalan, Bruker"
                      className={`${field} min-w-0 bg-paper`}
                    />
                  </label>
                  <div className="col-start-2 flex items-center justify-end gap-1 sm:col-start-auto">
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() => movePartner(index, -1)}
                      disabled={index === 0}
                      aria-label={`${index + 1}-hamkorni yuqoriga surish`}
                      title="Yuqoriga"
                    >
                      <Icon name="up" className="size-4" />
                    </button>
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() => movePartner(index, 1)}
                      disabled={index === rows.length - 1}
                      aria-label={`${index + 1}-hamkorni pastga surish`}
                      title="Pastga"
                    >
                      <Icon name="up" className="size-4 rotate-180" />
                    </button>
                    <button
                      type="button"
                      className={`${iconButton} hover:border-red-300 hover:text-red-600`}
                      onClick={() => removePartner(row.id)}
                      aria-label={`${row.name || `${index + 1}-hamkor`}ni o'chirish`}
                      title="O'chirish"
                    >
                      <Icon name="trash" className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="px-6 py-10 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-md border border-dashed border-line text-muted">
                <Icon name="users" className="size-5" />
              </span>
              <p className="mt-3 font-medium">Ro&apos;yxat hozircha bo&apos;sh</p>
              <p className="mt-1 text-sm text-muted">Hamkor qo&apos;shsangiz, u bosh sahifada ko&apos;rinadi.</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/70 px-4 py-3 sm:px-5">
            <button type="button" onClick={addPartner} disabled={rows.length >= 50} className={btnGhost}>
              <Icon name="plus" className="size-4" />
              Hamkor qo&apos;shish
            </button>
            <span className="text-xs text-muted">Har bir nom 100 belgigacha</span>
          </div>
        </section>

        <aside className="grid gap-5">
          <section className={`${card} overflow-hidden`} aria-labelledby="partners-preview-title">
            <div className="border-b border-line px-5 py-4">
              <p className="eyebrow text-muted">JONLI NAMUNA</p>
              <h2 id="partners-preview-title" className="mt-1 text-sm font-semibold">Saytdagi ko&apos;rinishi</h2>
            </div>
            <div className="p-4 sm:p-5">
              <div className="rounded-md border border-line bg-paper px-4 py-5">
                <p className="eyebrow text-muted">Rasmiy hamkorlarimiz</p>
                {names.length > 0 ? (
                  <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                    {names.map((name, index) => (
                      <li key={`${name}-${index}`} className="break-words text-sm font-semibold tracking-tight text-ink/70">
                        {name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-muted">Hamkor nomi kiritilmagan. Bo&apos;sh ro&apos;yxat saqlansa, bu blok saytda ko&apos;rinmaydi.</p>
                )}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">Tartibni o&apos;zgartirish tugmalari ham sayt qatorining tartibini o&apos;zgartiradi.</p>
            </div>
          </section>

          <section className={`${card} p-5`}>
            <div className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-accent/10 text-accent">
                <Icon name="check" className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Saqlash tartibi</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">Bo&apos;sh qatorlar saqlanmaydi. Bir xil nomlar takrorlanmasligi uchun avtomatik birlashtiriladi.</p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:px-5">
        <p className="text-sm text-muted">O&apos;zgarishlar saqlangach saytga darhol chiqadi.</p>
        <SubmitButton>Hamkorlarni saqlash</SubmitButton>
      </div>
    </form>
  );
}
