import { useState } from "react";
import api, { R, errorText } from "../services/api";
import { useApi, Alert, Table, date } from "../components/common";

export default function Alerts() {
  const [active, setActive] = useState(true);
  const { data, error, reload } = useApi(active ? `${R.alerts}/active` : R.alerts);
  const [failure, setFailure] = useState("");
  const read = async (id) => {
    try { await api.patch(`${R.alerts}/${id}/read`); setFailure(""); reload(); }
    catch (e) { setFailure(errorText(e)); }
  };
  return (
    <>
      <h1>Alertes</h1>
      <div className="row">
        <button className={active ? "" : "ghost"} onClick={() => setActive(true)}>Actives</button>
        <button className={active ? "ghost" : ""} onClick={() => setActive(false)}>Toutes</button>
      </div>
      <Alert text={failure || error} />
      <Table loading={!data && !error} heads={["Date", "Salle", "Appareil", "Message", "Valeur", "État", "Lecture"]}
        rows={(data?.alerts || []).map((a) => ({ key: a._id, cells: [
          date(a.createdAt), a.room?.name || "—", a.device?.name || "—", a.message,
          a.value == null ? "—" : `${a.value} ${a.type.includes("TEMPERATURE") ? "°C" : "%"}`,
          <span className={`tag ${a.isResolved ? "online" : "offline"}`}>{a.isResolved ? "Résolue" : "Active"}</span>,
          a.isRead ? "Lue" : <button className="ghost" onClick={() => read(a._id)}>Marquer comme lue</button>,
        ] }))} />
    </>
  );
}
