import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { StatusBadge, Modal, Input, Select, Btn } from "../components/UI";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import { formatCurrency, formatDate } from "../utils/formatters";

export default function Billing() {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saveError, setSaveError] = useState("");
  const [form, setForm] = useState({
    patient: "",
    amount: "",
    date: "",
    status: "Pending",
    description: "",
  });

  const load = () =>
    api
      .get("/billing")
      .then((r) => setBills(r.data))
      .catch((error) =>
        setSaveError(
          error.response?.data?.message || "Unable to load invoices.",
        ),
      );
  useEffect(() => {
    load();
    if (user.role !== "patient")
      api
        .get("/users?role=patient")
        .then((r) => setPatients(r.data))
        .catch(() => {});
  }, [user.role]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const openAdd = () => {
    setEditing(null);
    setSaveError("");
    setForm({
      patient: "",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      status: "Pending",
      description: "",
    });
    setShowModal(true);
  };

  const openEdit = (b) => {
    setEditing(b._id);
    setSaveError("");
    setForm({
      patient: b.patient?._id || "",
      amount: b.amount,
      date: b.date?.split("T")[0] || "",
      status: b.status,
      description: b.description || "",
    });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaveError("");
    try {
      if (editing) await api.put(`/billing/${editing}`, form);
      else await api.post("/billing", form);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(
        error.response?.data?.message ||
          "Unable to save the invoice. Please try again.",
      );
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete bill?")) return;
    setSaveError("");
    try {
      await api.delete(`/billing/${id}`);
      load();
    } catch (error) {
      setSaveError(
        error.response?.data?.message ||
          "Unable to delete the invoice. Please try again.",
      );
    }
  };

  const totalRevenue = bills
    .filter((b) => b.status === "Paid")
    .reduce((s, b) => s + b.amount, 0);
  const pending = bills
    .filter((b) => b.status === "Pending")
    .reduce((s, b) => s + b.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Billing & Payments
          </h1>
          <p className="text-gray-500 text-sm mt-1">{bills.length} invoices</p>
        </div>
        {user.role !== "patient" && (
          <Btn onClick={openAdd}>
            <Plus size={16} className="inline mr-1" />
            Generate Invoice
          </Btn>
        )}
      </div>

      {saveError && !showModal && (
        <p role="alert" className="text-sm text-red-600">
          {saveError}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Pending Amount</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {formatCurrency(pending)}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Total Invoices</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {bills.length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {[
                  "Bill No.",
                  "Patient",
                  "Description",
                  "Amount",
                  "Date",
                  "Status",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr
                  key={b._id}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-mono text-blue-600 font-medium">
                    {b.billNo}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {b.patient?.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {b.description || "—"}
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800">
                    {formatCurrency(b.amount)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatDate(b.date)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3">
                    {user.role !== "patient" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(b)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => remove(b._id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {bills.length === 0 && (
            <p className="text-center py-10 text-gray-400 text-sm">
              No bills found
            </p>
          )}
        </div>
      </div>

      {showModal && (
        <Modal
          title={editing ? "Edit Invoice" : "Generate Invoice"}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={save} className="space-y-4">
            <Select
              label="Patient"
              value={form.patient}
              onChange={(e) => set("patient", e.target.value)}
              required
            >
              <option value="">Select patient</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <Input
              label="Description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="e.g. Consultation + Lab Tests"
            />
            <Input
              label="Amount (₹)"
              type="number"
              value={form.amount}
              onChange={(e) => set("amount", e.target.value)}
              required
            />
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              required
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
            >
              <option>Pending</option>
              <option>Paid</option>
            </Select>
            {saveError && (
              <p role="alert" className="text-sm text-red-600">
                {saveError}
              </p>
            )}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">
                {editing ? "Update" : "Generate"}
              </Btn>
              <Btn
                type="button"
                variant="secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
