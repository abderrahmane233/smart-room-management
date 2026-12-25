import { useState } from "react";
import api, { R, errorText } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useApi, Alert, Table, Editor, date } from "../components/common";

const types = ["ESP32", "LED", "SENSOR", "FAN", "HEATER"].map((t) => [t, t]);

export default function Devices() {
  const { isAdmin } = useAuth();
  const { data, error, reload } = useApi(R.devices);
  const rooms = useApi(R.rooms);
  const [edit, setEdit] = useState(null);
  const users = useApi(isAdmin ? R.users : R.devices, null, 30000);
  const [failure, setFailure] = useState("");
  const [info, setInfo] = useState("");

  const all = [
    { name: "name", label: "Nom" },
    { name: "deviceId", label: "Identifiant (deviceId)" },
    { name: "type", label: "Type", options: types },
    { name: "room", label: "Salle", options: (rooms.data?.rooms || []).map((r) => [r._id, r.name]) },
    ...(isAdmin ? [{ name: "owner", label: "Propriétaire",
      options: (users.data?.users || []).map((u) => [u._id, `${u.name} (${u.email})`]) }] : []),
  ];
  // Un USER ne peut modifier que le nom (et l'activation)
  const fields = edit?._id && !isAdmin ? all.slice(0, 1) : all;

  const save = async (v) => {
    const body = { name: v.name };
    if (!v._id || isAdmin) Object.assign(body, { deviceId: v.deviceId, type: v.type, room: v.room });
    if (isAdmin) body.owner = v.owner;
    if (v._id) await api.put(`${R.devices}/${v._id}`, body);
    else await api.post(R.devices, body);
    reload();
  };
  const toggle = async (d) => {
    try { await api.put(`${R.devices}/${d._id}`, { isActive: !d.isActive }); setFailure(""); reload(); }
    catch (e) { setFailure(errorText(e)); }
  };

  const command = async (d, led) => {
    try {
      const { data } = await api.post(`${R.devices}/${d._id}/command`, { led });
      setInfo(`${data.message} (${d.name} : ${led ? "allumer" : "éteindre"})`);
      setFailure(""); reload();
    } catch (e) { setInfo(""); setFailure(errorText(e)); }
  };

  return (
    <>
      <h1>Appareils</h1>
      <button onClick={() => setEdit({ name: "", deviceId: "", type: "", room: "", owner: "" })}>Ajouter un appareil</button>
      <Alert text={failure || error || rooms.error || users.error} />
      {info && <p role="status">{info}</p>}
      <Table loading={!data && !error}
        heads={["Nom", "Identifiant", "Type", "Salle", ...(isAdmin ? ["Propriétaire"] : []), "Connexion", "Dernière donnée", "Actions"]}
        rows={(data?.devices || []).map((d) => ({ key: d._id, cells: [
          d.name, d.deviceId, d.type, d.room?.name || "—",
          ...(isAdmin ? [d.owner?.name || "—"] : []),
          <span className={`tag ${d.status}`}>{d.status === "online" ? "En ligne" : "Hors ligne"}</span>,
          date(d.lastSeen),
          <div className="row">
            <button className="ghost" onClick={() => setEdit({ ...d, room: d.room?._id || "", owner: d.owner?._id || "" })}>Modifier</button>
            <button className="ghost" onClick={() => toggle(d)}>{d.isActive ? "Désactiver" : "Activer"}</button>
            {["ESP32", "LED"].includes(d.type) && <>
              <button onClick={() => command(d, true)}>Allumer la LED</button>
              <button className="ghost" onClick={() => command(d, false)}>Éteindre</button>
            </>}
          </div>,
        ] }))} />
      {edit && <Editor title={edit._id ? "Modifier l’appareil" : "Nouvel appareil"}
        fields={fields} initial={edit} onSave={save} onClose={() => setEdit(null)} />}
    </>
  );
}
