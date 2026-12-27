import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { Modal, Input, Select, Btn } from "../components/UI";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import { formatDate } from "../utils/formatters";

export default function Records() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [saveError, setSaveError] = useState("");
  const [form, setForm] = useState({
    patient: "",
    doctor: "",
    diagnosis: "",
    history: "",
    date: "",
  });

  const load = () =>
    api
      .get("/records")
      .then((r) => setRecords(r.data))
      .catch((error) =>
        setSaveError(
          error.response?.data?.message || "Unable to load medical records.",
        ),
      );
  useEffect(() => {
    load();
    if (user?.role !== "patient")
      api
        .get("/users?role=doctor")
        .then((r) => setDoctors(r.data))
        .catch(() => {});
    if (user?.role !== "patient")
      api
        .get("/users?role=patient")
        .then((r) => setPatients(r.data))
        .catch(() => {});
  }, [user?.role]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const openAdd = () => {
    setEditing(null);
    setSaveError("");
    setForm({
      patient: user.role === "patient" ? user._id : "",
      doctor: user.role === "doctor" ? user._id : "",
      diagnosis: "",
      history: "",
      date: new Date().toISOString().split("T")[0],
    });
    setShowModal(true);
  };

  const openEdit = (record) => {
    setEditing(record._id);
    setSaveError("");
    setForm({
      patient: record.patient?._id || "",
      doctor: record.doctor?._id || "",
      diagnosis: record.diagnosis || "",
      history: record.history || "",
      date: record.date
        ? new Date(record.date).toISOString().split("T")[0]
        : "",
    });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaveError("");
    try {
      if (editing) await api.put(`/records/${editing}`, form);
      else await api.post("/records", form);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(
        error.response?.data?.message ||
          "Unable to save the medical record. Please try again.",
      );
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete record?")) return;
    setSaveError("");
    try {
      await api.delete(`/records/${id}`);
      setSelected(null);
      load();
    } catch (error) {
      setSaveError(
        error.response?.data?.message ||
          "Unable to delete the medical record. Please try again.",
      );
    }
  };

  if (selected) {
    const tabs = ["overview", "history", "reports", "prescriptions"];
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelected(null)}
            className="text-blue-600 hover:underline text-sm"
          >
            ← Back
          </button>
          <h1 className="text-xl font-bold text-gray-800">Medical Record</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
              {selected.patient?.name?.charAt(0)}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {selected.patient?.name}
              </h2>
              <p className="text-sm text-gray-500">
                Age: {selected.patient?.age} • Gender:{" "}
                {selected.patient?.gender}
              </p>
              <p className="text-sm text-gray-500">
                Doctor: {selected.doctor?.name} (
                {selected.doctor?.specialization})
              </p>
            </div>
          </div>
          <div className="flex gap-1 mt-4 border-b border-gray-100">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px
                  ${activeTab === t ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="pt-4">
            {activeTab === "overview" && (
              <div className="space-y-3">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase mb-1">
                    Diagnosis
                  </p>
                  <p className="text-gray-800 font-medium">
                    {selected.diagnosis}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                    Date
                  </p>
                  <p className="text-gray-700">{formatDate(selected.date)}</p>
                </div>
              </div>
            )}
            {activeTab === "history" && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 leading-relaxed">
                  {selected.history || "No history recorded."}
                </p>
              </div>
            )}
            {activeTab === "reports" && (
              <p className="text-gray-500 text-sm">No reports attached.</p>
            )}
            {activeTab === "prescriptions" && (
              <p className="text-gray-500 text-sm">No prescriptions linked.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Medical Records</h1>
          <p className="text-gray-500 text-sm mt-1">{records.length} records</p>
        </div>
        {user.role !== "patient" && (
          <Btn onClick={openAdd}>
            <Plus size={16} className="inline mr-1" />
            New Record
          </Btn>
        )}
      </div>

      {saveError && !showModal && (
        <p role="alert" className="text-sm text-red-600">
          {saveError}
        </p>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Patient", "Doctor", "Diagnosis", "Date", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr
                  key={r._id}
                  className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelected(r)}
                >
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {r.patient?.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{r.doctor?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{r.diagnosis}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatDate(r.date)}
                  </td>
                  <td
                    className="px-4 py-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex gap-2">
                      {user.role !== "patient" && (
                        <>
                          <button
                            aria-label="Edit medical record"
                            onClick={() => openEdit(r)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            aria-label="Delete medical record"
                            onClick={() => remove(r._id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {records.length === 0 && (
            <p className="text-center py-10 text-gray-400 text-sm">
              No records found
            </p>
          )}
        </div>
      </div>

      {showModal && (
        <Modal
          title={editing ? "Edit Medical Record" : "New Medical Record"}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={save} className="space-y-4">
            {user.role !== "patient" && (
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
            )}
            {user.role === "admin" && (
              <Select
                label="Doctor"
                value={form.doctor}
                onChange={(e) => set("doctor", e.target.value)}
                required
              >
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            )}
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              required
            />
            <Input
              label="Diagnosis / Title"
              value={form.diagnosis}
              onChange={(e) => set("diagnosis", e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                History / Notes
              </label>
              <textarea
                value={form.history}
                onChange={(e) => set("history", e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {saveError && (
              <p role="alert" className="text-sm text-red-600">
                {saveError}
              </p>
            )}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">
                {editing ? "Update Record" : "Save Record"}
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
