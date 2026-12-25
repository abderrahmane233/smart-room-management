import { R } from "../services/api";
import { useApi, Alert, date } from "../components/common";

export default function Dashboard() {
  const rooms = useApi(R.rooms);
  const devices = useApi(R.devices);
  const alerts = useApi(`${R.alerts}/active`);
  const measures = useApi(R.measurements);
  const list = measures.data?.measurements || [];
  const stats = [
    ["Salles", rooms.data?.count],
    ["Appareils", devices.data?.count],
    ["Appareils en ligne", devices.data?.devices.filter((d) => d.status === "online").length],
    ["Alertes actives", alerts.data?.count],
  ];
  return (
    <>
      <h1>Tableau de bord</h1>
      <Alert text={rooms.error || devices.error || alerts.error || measures.error} />
      <div className="grid">{stats.map(([l, v]) => (
        <div className="card" key={l}><span>{l}</span><b className="big">{v ?? "…"}</b></div>
      ))}</div>
      <h2>Confort par salle</h2>
      <div className="grid">{rooms.data?.rooms.map((room) => {
        // Les mesures arrivent de la plus récente à la plus ancienne
        const m = list.find((x) => x.room?._id === room._id);
        return (
          <div className="card" key={room._id}>
            <h3>{room.name}</h3>
            {m ? (
              <>
                <div className="gauge" style={{ "--v": room.comfortIndex }}><b>{room.comfortIndex}</b></div>
                <p>{m.temperature} °C, {m.humidity} % d’humidité</p>
                <small>{m.source === "simulated" ? "Donnée simulée" : "Donnée réelle"}, {date(m.timestamp)}</small>
              </>
            ) : <p>Pas de mesure récente.</p>}
          </div>
        );
      })}</div>
      {rooms.data?.count === 0 && <p>Aucune salle associée pour le moment.</p>}
    </>
  );
}
