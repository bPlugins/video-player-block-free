import { Outlet, Link, useLocation } from "react-router-dom";
import { __ } from "@wordpress/i18n";

import Header from "./Header";

const Layout = (props) => {
  const location = useLocation();
  const navigation = [
    { name: __("Welcome", "video-player-block"), href: "/welcome" },
    { name: __("Demos", "video-player-block"), href: "/demos" },
    { name: __("Pricing", "video-player-block"), href: "/pricing" },
    { name: __("Feature Comparison", "video-player-block"), href: "/feature-comparison" },
    { name: __("Settings", "video-player-block"), href: "/settings" },
  ];

  return (
    <div className="bPlDashboard">
      <Header {...props}>
        <nav className="bPlDashboardNav">
          {navigation?.map((item, index) => (
            <Link
              key={index}
              to={item.href}
              className={`navLink ${
                location.pathname === item.href ? "active" : ""
              }`}>
              {item.name}
            </Link>
          ))}
        </nav>
      </Header>

      <main className="bPlDashboardMain">
        <Outlet />
      </main>
    </div>
  );
};
export default Layout;
