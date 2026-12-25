import { useCallback, useEffect, useState } from "react";
import api, { errorText } from "../services/api";

// Charge une URL et l'actualise toutes les `ms` millisecondes
export function useApi(url, params, ms = 5000) {
  const key = JSON.stringify(params || {});
  const [state, setState] = useState({ data: null, error: "" });
  const reload = useCallback(async () => {
    try {
      const { data } = await api.get(url, { params: JSON.parse(key) });
      setState({ data, error: "" });
    } catch (e) {
      setState((s) => ({ data: s.data, error: errorText(e) }));
    }
  }, [url, key]);
  useEffect(() => {
    setState({ data: null, error: "" });
    reload();
    const id = setInterval(reload, ms);
    return () => clearInterval(id);
  }, [reload, ms]);
  return { ...state, reload };
}

export const Alert = ({ text }) => text ? <p className="error" role="alert">{text}</p> : null;
export const date = (d) => d ? new Date(d).toLocaleString("fr-FR") : "Jamais";

export function Table({ heads, rows, loading }) {
  if (loading) return <p>Chargement…</p>;
  if (!rows.length) return <p className="card">Aucune donnée à afficher.</p>;
  return (
    <div className="card scroll"><table>
      <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.key}>{r.cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
      ))}</tbody>
    </table></div>
  );
}

// Formulaire générique d'ajout et de modification
export function Editor({ title, fields, initial, onSave, onClose }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await onSave(values); onClose(); }
    catch (err) { setError(errorText(err)); setBusy(false); }
  };
  const set = (name, v) => setValues({ ...values, [name]: v });
  return (
    <div className="modal">
      <form className="card" onSubmit={submit}>
        <h2>{title}</h2>
        {fields.map((f) => (
          <label key={f.name}>{f.label}
            {f.options ? (
              <select required value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">Choisir…</option>
                {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ) : (
              <input type={f.type || "text"} step="any" required={!f.optional}
                value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
            )}
          </label>
        ))}
        <Alert text={error} />
        <div className="row">
          <button disabled={busy}>Enregistrer</button>
          <button type="button" className="ghost" onClick={onClose}>Annuler</button>
        </div>
      </form>
    </div>
  );
}
