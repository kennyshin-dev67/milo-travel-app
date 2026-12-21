"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createExpense, disputeExpense, updateReceiptThreshold } from "@/app/actions/expenses";
import { currencyExponent, minorToMajor, parseMoneyToMinor, splitEqually } from "@/lib/expenses";

type Participant = { id: string; displayName: string };

export function ExpenseForm({ experienceId, currency, receiptThreshold, members, currentUserId }: { experienceId: string; currency: string; receiptThreshold: number; members: Participant[]; currentUserId: string }) {
  const [mode, setMode] = useState("EQUAL"); const [selected, setSelected] = useState(members.map((member) => member.id)); const [amount, setAmount] = useState(""); const [pending, startTransition] = useTransition(); const [error, setError] = useState(""); const [success, setSuccess] = useState(""); const router = useRouter();
  const amountMinor = parseMoneyToMinor(amount, currency);
  const equallySplit = useMemo(() => amountMinor ? splitEqually(amountMinor, selected) : null, [amountMinor, selected]);
  const currencyFormat = new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 });
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); setError(""); setSuccess(""); startTransition(async () => { const result = await createExpense(experienceId, form); if (result.error) { setError(result.error); return; } setSuccess(result.success ?? "Saved."); (event.currentTarget as HTMLFormElement | null)?.reset?.(); setAmount(""); router.refresh(); }); }
  return <section className="panel"><div className="panel-title-row"><div><h2>Add a shared expense</h2><p>Every confirmed participant can record an expense. No payment is taken here.</p></div><span className="pill good">{currency} group</span></div>
    <form onSubmit={submit} className="expense-form">
      <div className="form-grid"><div className="field"><label htmlFor="expenseDescription">What was paid for?</label><input id="expenseDescription" name="description" required minLength={3} maxLength={1000} placeholder="Shared airport transfer" /></div><div className="field"><label htmlFor="expenseCategory">Category</label><select id="expenseCategory" name="category"><option>Transport</option><option>Accommodation</option><option>Food</option><option>Activity</option><option>Supplies</option><option>Other</option></select></div></div>
      <div className="field"><label htmlFor="expenseAmount">Total amount ({currency})</label><input id="expenseAmount" name="amount" type="number" min={currencyExponent(currency) ? Math.pow(10, -currencyExponent(currency)) : 1} max="1000000" step={currencyExponent(currency) ? Math.pow(10, -currencyExponent(currency)) : 1} required value={amount} onChange={(event) => setAmount(event.target.value)} /><small className="field-help">Receipt required at or above {currencyFormat.format(minorToMajor(receiptThreshold, currency))}. Receipt storage isn’t configured yet.</small></div>
      {Number(amount) > 0 && amountMinor !== null && amountMinor >= receiptThreshold && <div className="notice">This expense is at or above the group’s receipt threshold. It can’t be submitted until secure receipt storage is configured.</div>}
      <fieldset className="split-picker"><legend>How should the group share it?</legend><div className="choice-row"><label><input type="radio" name="splitMode" value="EQUAL" checked={mode === "EQUAL"} onChange={() => setMode("EQUAL")} /> Equal</label><label><input type="radio" name="splitMode" value="AMOUNT" checked={mode === "AMOUNT"} onChange={() => setMode("AMOUNT")} /> Custom amounts</label><label><input type="radio" name="splitMode" value="PERCENT" checked={mode === "PERCENT"} onChange={() => setMode("PERCENT")} /> Percentages</label></div>
        <div className="split-people">{members.map((member) => { const included = selected.includes(member.id); const equal = equallySplit?.find((share) => share.userId === member.id)?.amountMinor; return <div className="split-person" key={member.id}><label><input name="participantIds" type="checkbox" value={member.id} checked={included} onChange={(event) => setSelected((old) => event.target.checked ? [...old, member.id] : old.filter((id) => id !== member.id))} /> {member.displayName}{member.id === currentUserId ? " (you)" : ""}</label>{included && mode !== "EQUAL" && <input className="split-value" name="splitValues" type="number" min="0" max={mode === "PERCENT" ? 100 : 1000000} step={mode === "PERCENT" ? "0.01" : "0.01"} required aria-label={`${mode === "PERCENT" ? "Percent" : "Amount"} for ${member.displayName}`} placeholder={mode === "PERCENT" ? "Percent" : currency} />}{included && mode === "EQUAL" && equal != null && <span>{currencyFormat.format(minorToMajor(equal, currency))}</span>}</div>; })}</div>
      </fieldset>
      {mode === "EQUAL" && amountMinor !== null && equallySplit && <div className="split-summary">{selected.length} people · {currencyFormat.format(minorToMajor(amountMinor, currency))} total · remainder units are assigned deterministically</div>}
      {mode !== "EQUAL" && <p className="field-help">{mode === "AMOUNT" ? "The selected shares must add up exactly to the total." : "Selected percentages must add up to exactly 100%."}</p>}
      {error && <div className="form-error" role="alert">{error}</div>}{success && <div className="notice" role="status">{success}</div>}
      <button className="button" disabled={pending || !selected.length || !amountMinor || amountMinor >= receiptThreshold}>{pending ? "Saving expense…" : "Record shared expense ↗"}</button>
    </form>
  </section>;
}

export function DisputeExpenseButton({ expenseId }: { expenseId: string }) {
  const [open, setOpen] = useState(false); const [pending, startTransition] = useTransition(); const [error, setError] = useState(""); const [success, setSuccess] = useState(""); const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const reason = String(new FormData(event.currentTarget).get("reason") ?? ""); setError(""); startTransition(async () => { const result = await disputeExpense(expenseId, reason); if (result.error) { setError(result.error); return; } setSuccess(result.success ?? "Dispute recorded."); setOpen(false); router.refresh(); }); }
  if (!open) return <div><button className="button tiny secondary" type="button" onClick={() => setOpen(true)}>Dispute</button>{success && <p className="form-note" role="status">{success}</p>}{error && <p className="form-error" role="alert">{error}</p>}</div>;
  return <form onSubmit={submit}><div className="field"><label htmlFor={`reason-${expenseId}`}>What concerns you about this expense?</label><textarea id={`reason-${expenseId}`} name="reason" minLength={5} maxLength={1000} required /></div>{error && <p className="form-error" role="alert">{error}</p>}<div className="button-row"><button className="button secondary tiny" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="button tiny" disabled={pending}>{pending ? "Sending…" : "Submit dispute"}</button></div></form>;
}

export function ReceiptThresholdForm({ experienceId, currency, threshold }: { experienceId: string; currency: string; threshold: number }) {
  const [pending, startTransition] = useTransition(); const [error, setError] = useState(""); const [message, setMessage] = useState(""); const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const amount = String(new FormData(event.currentTarget).get("threshold") ?? ""); setError(""); setMessage(""); startTransition(async () => { const result = await updateReceiptThreshold(experienceId, amount); if (result.error) { setError(result.error); return; } setMessage(result.success ?? "Updated."); router.refresh(); }); }
  const exponent = currencyExponent(currency); const current = minorToMajor(threshold, currency);
  return <form className="threshold-form" onSubmit={submit}><div><strong>Receipt threshold</strong><small>Current: {new Intl.NumberFormat("en", { style: "currency", currency }).format(current)}. At or above this amount requires a receipt.</small></div><label className="sr-only" htmlFor="threshold">Receipt threshold amount</label><input id="threshold" name="threshold" type="number" min="0" max="1000000" step={exponent ? Math.pow(10, -exponent) : 1} defaultValue={current.toFixed(exponent)} required /><button className="button secondary tiny" disabled={pending}>{pending ? "Saving…" : "Update"}</button>{error && <span className="form-error" role="alert">{error}</span>}{message && <span className="field-help" role="status">{message}</span>}</form>;
}
