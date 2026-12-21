import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCurrentUser } from "@/lib/server-auth";
import { prisma } from "@/lib/prisma";
import { netBalances, minorToMajor } from "@/lib/expenses";
import { DisputeExpenseButton, ExpenseForm, ReceiptThresholdForm } from "@/components/expense-manager";

export default async function ExperienceExpensesPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireCurrentUser();
  const { id } = await params;
  const experience = await prisma.experience.findUnique({
    where: { id },
    include: {
      members: {
        where: { status: "CONFIRMED" },
        include: { user: { select: { id: true, profile: { select: { displayName: true } } } } },
        orderBy: { joinedAt: "asc" },
      },
    },
  });
  if (!experience) notFound();
  if (!experience.members.some((member) => member.userId === user.id)) notFound();
  const expenses = await prisma.expense.findMany({
    where: { experienceId: id },
    include: {
      submittedBy: { select: { id: true, profile: { select: { displayName: true } } } },
      splits: { include: { user: { select: { id: true, profile: { select: { displayName: true } } } } } },
    },
    orderBy: { createdAt: "desc" }, take: 200,
  });
  const balances = netBalances(expenses.map((expense) => ({ submittedById: expense.submittedById, status: expense.status, splits: expense.splits.map((split) => ({ userId: split.userId, amountMinor: split.owedAmountMinor })) })));
  const format = (minor: number) => new Intl.NumberFormat("en", { style: "currency", currency: experience.currency, maximumFractionDigits: 2 }).format(minorToMajor(minor, experience.currency));
  const members = experience.members.map((member) => ({ id: member.userId, displayName: member.user.profile?.displayName ?? "Traveler" }));
  const isOrganizer = experience.organizerId === user.id;
  return <main className="shell dashboard"><Link className="back-link" href={"/experiences/" + id}>← {experience.title}</Link><div className="page-heading"><div><div className="eyebrow"><span className="dot" /> Shared transparently</div><h1>Group expenses.</h1><p>Shared cost records for confirmed participants in {experience.title}. No money moves in this tracker.</p></div><span className="pill good">{experience.currency}</span></div>
    <div className="expense-layout"><section className="expense-main"><ExpenseForm experienceId={id} currency={experience.currency} receiptThreshold={experience.receiptThreshold} members={members} currentUserId={user.id} /><section className="panel"><div className="panel-title-row"><div><h2>Expense history</h2><p>Disputed expenses are left out of balance totals until resolved.</p></div><span className="pill">{expenses.length}</span></div>{expenses.length ? <div className="expense-list">{expenses.map((expense) => <article className="expense-card" key={expense.id}><div className="expense-title"><div><strong>{expense.description}</strong><small>{expense.category} · {expense.submittedBy.profile?.displayName ?? "Traveler"} · {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(expense.createdAt)}</small></div><div><strong>{format(expense.amountMinor)}</strong><span className={"pill " + (expense.status === "DISPUTED" ? "" : "good")}>{expense.status}</span></div></div><div className="split-details">{expense.splits.map((split) => <span key={split.id}>{split.user.profile?.displayName ?? "Traveler"}: {format(split.owedAmountMinor)}</span>)}</div>{expense.status === "DISPUTED" && <div className="notice">Disputed: {expense.disputeReason}</div>}{expense.submittedById !== user.id && expense.status === "SUBMITTED" && <DisputeExpenseButton expenseId={expense.id} />}</article>)}</div> : <div className="empty-inline">The group hasn’t recorded any expenses yet. Add a small shared cost to try the split calculator.</div>}</section></section>
      <aside className="expense-sidebar"><section className="panel"><h2>Net group balances</h2><p>Calculated from undisputed shared expense records. These are obligations to settle outside the app; no payments are initiated or verified here.</p><div className="balance-list">{members.map((member) => { const balance = balances.get(member.id) ?? 0; return <div className="balance-row" key={member.id}><span>{member.displayName}{member.id === user.id ? " (you)" : ""}</span><strong className={balance > 0 ? "positive" : balance < 0 ? "negative" : ""}>{balance > 0 ? "owed " + format(balance) : balance < 0 ? "owes " + format(Math.abs(balance)) : "even"}</strong></div>; })}</div></section>
        {isOrganizer && <section className="panel"><ReceiptThresholdForm experienceId={id} currency={experience.currency} threshold={experience.receiptThreshold} /><p className="form-note">Uploads are not available until secure file storage is configured. Expenses at or above the threshold are blocked until then.</p></section>}
        <div className="safety-callout"><strong>Shared expense only</strong><p>Personal shopping is not a group expense unless the participants explicitly agree. Keep receipt and payment details private until secure upload and payment services are available.</p></div>
      </aside>
    </div>
  </main>;
}
