import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import api, { R, errorText } from "../services/api";
import { Alert } from "../components/common";

export default function Login() {
  const { login } = useAuth();
  const [signup, setSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const field = (name, label, type, extra) => (
    <label>{label}
      <input type={type} required {...extra} value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
    </label>
  );
  const submit = async (e) => {
    e.preventDefault();
    setError(""); setInfo("");
    try {
      if (signup) {
        const { data } = await api.post(`${R.auth}/register`, form);
        setInfo(data.message);
        setSignup(false);
      } else await login(form.email, form.password);
    } catch (err) { setError(errorText(err)); }
  };
  return (
    <div className="login">
      <form className="card" onSubmit={submit}>
        <h1>Smart Room</h1>
        <p>{signup ? "Créez votre compte utilisateur." : "Connectez-vous pour suivre vos salles."}</p>
        {signup && field("name", "Nom", "text")}
        {field("email", "Email", "email")}
        {field("password", "Mot de passe", "password", signup ? { minLength: 8 } : {})}
        <Alert text={error} />
        {info && <p>{info}</p>}
        <button>{signup ? "Créer le compte" : "Se connecter"}</button>
        <button type="button" className="ghost" onClick={() => setSignup(!signup)}>
          {signup ? "J’ai déjà un compte" : "Créer un compte"}
        </button>
      </form>
    </div>
  );
}
