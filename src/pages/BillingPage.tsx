import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Download, Wallet } from "lucide-react";
import { Card } from "../components/common/Card";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { PageHeader } from "../components/common/PageHeader";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { useApp } from "../hooks/useApp";
import { api } from "../service/api.ts";
import { formatDate } from "../utils/dates";
import { formatCurrency } from "../utils/formatters";
import type { InvoiceStatus } from "../types";

const INVOICE_FILTERS: ("All" | InvoiceStatus)[] = ["All", "Paid", "Pending", "Overdue", "Refunded"];

interface ApiInvoice {
  _id: string;
  patient: { _id: string; name: string } | string;
  clinicId: string;
  date: string;
  items: { description: string; amount: number }[];
  amount: number;
  status: InvoiceStatus;
  paymentMethod: string;
}

interface ApiClaim {
  _id: string;
  patient: { _id: string; name: string } | string;
  provider: string;
  policyNumber: string;
  amount: number;
  status: "Submitted" | "In Review" | "Approved" | "Rejected";
  createdAt?: string;
}

export function BillingPage() {
  const { clinicId, showToast } = useApp();
  const [statusFilter, setStatusFilter] = useState<"All" | InvoiceStatus>("All");
  const [invoices, setInvoices] = useState<ApiInvoice[]>([]);
  const [claims, setClaims] = useState<ApiClaim[]>([]);

  const loadBilling = () => {
    api
      .get<ApiInvoice[]>(`/billing/invoices?clinicId=${clinicId}`)
      .then(setInvoices)
      .catch(() => showToast("error", "Invoices load nahi hue. Server chal raha hai?"));

    api
      .get<ApiClaim[]>("/billing/claims")
      .then(setClaims)
      .catch(() => showToast("error", "Claims load nahi hue."));
  };

  useEffect(() => {
    loadBilling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicId]);

  const patientName = (p: { _id: string; name: string } | string) =>
    typeof p === "string" ? p : p.name;

  const paidTotal = invoices
    .filter((i) => i.status === "Paid")
    .reduce((total, invoice) => total + invoice.amount, 0);

  const outstanding = invoices
    .filter((i) => i.status === "Pending" || i.status === "Overdue")
    .reduce((total, invoice) => total + invoice.amount, 0);

  const approvedClaims = claims.filter((c) => c.status === "Approved").length;

  const visibleInvoices =
    statusFilter === "All" ? invoices : invoices.filter((i) => i.status === statusFilter);

  const markStatus = (id: string, status: InvoiceStatus) => {
    api
      .patch(`/billing/invoices/${id}/status`, { status })
      .then(() => {
        showToast("success", `Invoice ${status.toLowerCase()} ho gaya.`);
        loadBilling();
      })
      .catch((err: Error) => showToast("error", err.message));
  };

  return (
    <>
      <PageHeader
        title="Billing & Insurance"
        subtitle="Invoices, payments and insurance claims."
        icon={Wallet}
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Revenue collected" value={formatCurrency(paidTotal)} hint="Paid invoices" icon={Wallet} />
        <StatCard title="Outstanding" value={formatCurrency(outstanding)} hint="Pending + overdue" icon={Clock} tone="amber" />
        <StatCard title="Approved claims" value={String(approvedClaims)} hint="Insurance" icon={CheckCircle2} tone="green" />
      </div>

      <Card className="mb-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-mq-navy">Invoices</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | InvoiceStatus)}
            className="rounded-xl border border-mq-border px-3 py-2.5 text-sm outline-none"
          >
            {INVOICE_FILTERS.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <DataTable headers={["Invoice", "Patient", "Date", "Items", "Amount", "Method", "Status", "Action"]}>
          {visibleInvoices.map((invoice) => (
            <tr key={invoice._id} className="hover:bg-mq-card-soft">
              <td className="px-4 py-3 font-bold text-mq-teal-dark">{invoice._id.slice(-6)}</td>
              <td className="px-4 py-3 font-semibold">{patientName(invoice.patient)}</td>
              <td className="px-4 py-3">{formatDate(invoice.date)}</td>
              <td className="px-4 py-3 text-mq-muted">{invoice.items.map((item) => item.description).join(", ")}</td>
              <td className="px-4 py-3 font-bold">{formatCurrency(invoice.amount)}</td>
              <td className="px-4 py-3">{invoice.paymentMethod}</td>
              <td className="px-4 py-3">
                <StatusBadge value={invoice.status} />
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {invoice.status !== "Paid" && (
                    <button
                      type="button"
                      onClick={() => markStatus(invoice._id, "Paid")}
                      className="rounded-lg bg-mq-success-soft px-3 py-1.5 text-xs font-bold text-emerald-700"
                    >
                      Mark paid
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Download invoice"
                    onClick={() => showToast("info", "Invoice download is not available in this demo.")}
                    className="text-mq-teal-dark"
                  >
                    <Download size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
        {visibleInvoices.length === 0 && <EmptyState title="Invoices" />}
      </Card>

      <Card>
        <h2 className="mb-4 font-bold text-mq-navy">Insurance claims</h2>
        <DataTable headers={["Claim", "Patient", "Provider", "Policy", "Amount", "Status"]}>
          {claims.map((claim) => (
            <tr key={claim._id} className="hover:bg-mq-card-soft">
              <td className="px-4 py-3 font-bold text-mq-teal-dark">{claim._id.slice(-6)}</td>
              <td className="px-4 py-3 font-semibold">{patientName(claim.patient)}</td>
              <td className="px-4 py-3">{claim.provider}</td>
              <td className="px-4 py-3 text-mq-muted">{claim.policyNumber}</td>
              <td className="px-4 py-3 font-bold">{formatCurrency(claim.amount)}</td>
              <td className="px-4 py-3">
                <StatusBadge value={claim.status} />
              </td>
            </tr>
          ))}
        </DataTable>
        {claims.length === 0 && <EmptyState title="Claims" message="Abhi koi insurance claim nahi hai." />}
      </Card>
    </>
  );
}