import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { R } from "../services/api";
import { useApi, Alert, Table, date } from "../components/common";

export default function Measurements({ chart }) {
  const [f, setF] = useState({ room: "", device: "", startDate: "", endDate: "" });
  const params = {};
  for (const [k, v] of Object.entries(f))
    if (v) params[k] = k.endsWith("Date") ? new Date(v).toISOString() : v;

  const { data, error } = useApi(R.measurements, params);
  const rooms = useApi(R.rooms);
  const devices = useApi(R.devices);
  const list = data?.measurements || [];
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const select = (k, label, items = []) => (
    <label>{label}<select value={f[k]} onChange={set(k)}>
      <option value="">Tout</option>
      {items.map((i) => <option key={i._id} value={i._id}>{i.name}</option>)}
    </select></label>
  );
  const points = [...list].reverse().map((m) => ({ ...m, time: date(m.timestamp) }));

  return (
    <>
      <h1>{chart ? "Température et humidité" : "Historique des mesures"}</h1>
      <div className="card filters">
        {select("room", "Salle", rooms.data?.rooms)}
        {select("device", "Appareil", devices.data?.devices)}
        <label>Du<input type="datetime-local" value={f.startDate} onChange={set("startDate")} /></label>
        <label>Au<input type="datetime-local" value={f.endDate} onChange={set("endDate")} /></label>
      </div>
      <Alert text={error} />
      <p>Les 100 mesures les plus récentes au maximum.</p>
      {chart ? (
        <>
          {!f.room && !f.device && <p>Choisissez une salle ou un appareil pour éviter de mélanger les courbes.</p>}
          {[["temperature", "Température (°C)", "#c2410c"], ["humidity", "Humidité (%)", "#0369a1"]].map(([k, label, color]) => (
            <div className="card" key={k}>
              <h2>{label}</h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={points}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" minTickGap={60} />
                  <YAxis domain={["auto", "auto"]} width={40} />
                  <Tooltip />
                  <Line dataKey={k} name={label} stroke={color} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ))}
        </>
      ) : (
        <Table loading={!data && !error} heads={["Date", "Salle", "Appareil", "Température", "Humidité", "Source"]}
          rows={list.map((m) => ({ key: m._id, cells: [
            date(m.timestamp), m.room?.name || "—", m.device?.name || "—",
            `${m.temperature} °C`, `${m.humidity} %`, m.source === "simulated" ? "Simulée" : "Réelle",
          ] }))} />
      )}
    </>
  );
}
