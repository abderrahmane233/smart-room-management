import { useState } from "react";
import api, { R, errorText } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useApi, Alert, Table, Editor } from "../components/common";

const fields = [
  { name: "name", label: "Nom" },
  { name: "description", label: "Description", optional: true },
  { name: "temperatureThreshold", label: "Seuil de température (°C)", type: "number" },
  { name: "humidityThreshold", label: "Seuil d’humidité (%)", type: "number" },
];
const status = { name: "status", label: "État", options: [["active", "Active"], ["inactive", "Inactive"]] };
const empty = { name: "", description: "", temperatureThreshold: 25, humidityThreshold: 60 };

export default function Rooms() {
  const { isAdmin } = useAuth();
  const { data, error, reload } = useApi(R.rooms);
  const [edit, setEdit] = useState(null);
  const [failure, setFailure] = useState("");

  const save = async (v) => {
    const body = {
      name: v.name, description: v.description,
      temperatureThreshold: Number(v.temperatureThreshold),
      humidityThreshold: Number(v.humidityThreshold),
    };
    if (v._id) await api.put(`${R.rooms}/${v._id}`, { ...body, status: v.status });
    else await api.post(R.rooms, body);
    reload();
  };
  const remove = async (room) => {
    if (!window.confirm(`Supprimer la salle « ${room.name} » ?`)) return;
    try { await api.delete(`${R.rooms}/${room._id}`); setFailure(""); reload(); }
    catch (e) { setFailure(errorText(e)); }
  };

  return (
    <>
      <h1>Salles</h1>
      {isAdmin && <button onClick={() => setEdit(empty)}>Ajouter une salle</button>}
      <Alert text={failure || error} />
      <Table loading={!data && !error}
        heads={["Nom", "Description", "Seuils", "Confort", "État", ...(isAdmin ? ["Actions"] : [])]}
        rows={(data?.rooms || []).map((r) => ({ key: r._id, cells: [
          r.name, r.description, `${r.temperatureThreshold} °C / ${r.humidityThreshold} %`,
          `${r.comfortIndex}/100`, r.status === "active" ? "Active" : "Inactive",
          ...(isAdmin ? [<div className="row">
            <button className="ghost" onClick={() => setEdit(r)}>Modifier</button>
            <button className="danger" onClick={() => remove(r)}>Supprimer</button>
          </div>] : []),
        ] }))} />
      {edit && <Editor title={edit._id ? "Modifier la salle" : "Nouvelle salle"}
        fields={edit._id ? [...fields, status] : fields}
        initial={edit} onSave={save} onClose={() => setEdit(null)} />}
    </>
  );
}
