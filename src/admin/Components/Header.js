import { useState, cloneElement, isValidElement, Children } from "react";
import { __ } from "@wordpress/i18n";

// Same look as the shared dashboard header, without the upgrade button
import "../../../../bpl-tools/Admin/Header/style.scss";

const Header = ({ name, media, version, displayOurPlugins, children }) => {
  const { logo } = media || {};
  const [isNavOpen, setIsNavOpen] = useState(false);

  const navChildren = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const cls = child.props.className || "";
    if (!cls.includes("bPlDashboardNav")) return child;
    return cloneElement(child, {
      className: `${cls}${isNavOpen ? " open" : ""}`,
      onClick: (e) => {
        child.props.onClick?.(e);
        setIsNavOpen(false);
      },
    });
  });

  return (
    <div className="bPlDashboardHeader">
      <div className="pluginInfo">
        {logo && <img src={logo} alt={name || ""} />}
        {name && <h1>{name}</h1>}
        {version && <div className="pluginVersion">v{version}</div>}
      </div>

      <button
        className={`bplHamburger${isNavOpen ? " open" : ""}`}
        onClick={() => setIsNavOpen((v) => !v)}
        aria-label={__("Toggle navigation", "video-player-block")}
        aria-expanded={isNavOpen}>
        <span />
        <span />
        <span />
      </button>

      {navChildren}

      <div className="navButtons">
        {displayOurPlugins && (
          <a className="linkButton" href="#our-plugins">
            {__("Our Plugins", "video-player-block")}
          </a>
        )}
      </div>
    </div>
  );
};
export default Header;
