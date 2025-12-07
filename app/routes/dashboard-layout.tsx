import { Outlet } from "react-router";
import { ConfigProvider } from "~/features/config-context/config-context";
import { DashboardLayoutMenu } from "~/features/dashboard-layout-menu";


export default function DashboardLayout() {
  return (
    <ConfigProvider>
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="md:max-w-64 md:flex-shrink-0 text-textAside bg-bgAside">
          <DashboardLayoutMenu />
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </ConfigProvider>
  );
}
