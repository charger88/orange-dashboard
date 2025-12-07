import { NavLink } from "react-router";
import { useMainConfig } from "~/hooks/use-main-config";

export function DashboardLayoutMenu() {
  const config = useMainConfig()
  return (
    <ul>
      {Object.entries(config.dashboards).map(([id, dashboard]) => (
        <li key={id}>
          <NavLink
            to={`/dashboards/${id}`}
            className={({ isActive }) =>
              [
                "block px-4 py-2 text-sm font-semibold",
                isActive ? "bg-bg text-text" : "",
              ].join(" ")
            }
          >
            {dashboard.name}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
