import { __ } from "@wordpress/i18n";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Welcome from "../../../../bpl-tools/Admin/Welcome";
import Demos from "./DemosNewTab";
import Pricing from "../../../../bpl-tools/Admin/Pricing";
import FeatureCompare from "../../../../bpl-tools/Admin/FeatureCompare";
import Layout from "./Layout";
import Settings from "../../../../bpl-tools/Admin/Settings";
import { demoInfo, pricingInfo, welcomeInfo } from "../utils/data";
import getProduct from "../utils/product";

// What uninstall.php really deletes
const cleanupItems = [
  __("All Video Player posts and their data", "video-player-block"),
  __("Plugin settings and options", "video-player-block"),
];

const product = getProduct();

const App = (props) => {
  const { adminUrl } = props;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout {...props} />}>
          <Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
          <Route path="welcome" element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
          <Route
            path="demos"
            element={<Demos demoInfo={demoInfo} {...props} />}
          />

          <Route
            path="pricing"
            element={
              <Pricing product={product} pricingInfo={pricingInfo} options={{}} {...props} />
            }
          />

          <Route
            path="feature-comparison"
            element={<FeatureCompare product={product} plans={["free", "pro"]} {...props} />}
          />

          <Route path="settings" element={<Settings {...props} ajaxAction="vpbpSaveUninstallOption" cleanupItems={cleanupItems} />} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Route>
      </Routes>
    </Router>
  );
};
export default App;
