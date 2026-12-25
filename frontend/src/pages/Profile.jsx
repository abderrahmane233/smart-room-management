import { R } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useApi, Alert, date } from "../components/common";

function AdminStatus() {
  const { data, error } = useApi(`${R.admin}/dashboard`, null, 60000);
  return <><Alert text={error} /><p>{data?.message}</p></>;
}

export default function Profile() {
  const { user, isAdmin } = useAuth();
  const { data, error } = useApi(`${R.users}/profile`, null, 60000);
  return (
    <>
      <h1>Mon profil</h1>
      <Alert text={error} />
      <div className="card">
        <h2>{user.name}</h2>
        <p>{user.email}</p>
        <p>Rôle : {data?.user.role || user.role}</p>
        {data?.user.exp && <p>Session valable jusqu’au {date(data.user.exp * 1000)}</p>}
        {isAdmin && <AdminStatus />}
      </div>
    </>
  );
}
