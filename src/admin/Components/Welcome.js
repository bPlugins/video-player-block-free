import "../../../../bpl-tools/Admin/Welcome/style.scss";
import FreeOverview from "../../../../bpl-tools/Admin/Welcome/Overview/Free";
import GettingStarted from "../../../../bpl-tools/Admin/Welcome/GettingStarted";
import ProAds from "../../../../bpl-tools/Admin/Welcome/ProAds";
import Changelog from "../../../../bpl-tools/Admin/Welcome/Changelog";
import Info from "../../../../bpl-tools/Admin/Welcome/Info";

// The free plugin uses the free Overview, so the bundle holds no Pro plan branch.
const Welcome = (props) => {
  const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel } = props;
  const hasTabs = gettingStarted?.tabs?.length > 0;

  return (
    <div className="bPlDashboardWelcome">
      <div className={`heroRow ${hasTabs ? "" : "singleCol"}`}>
        <FreeOverview {...props} />
        {hasTabs && <GettingStarted {...gettingStarted} pages={pages} />}
      </div>

      <div className="contentRow">
        <Changelog {...props} limit={changelogsLimit} loadMoreLabel={changelogsReadMoreLabel} />
        <ProAds {...props} />
      </div>

      <Info {...props} />
    </div>
  );
};

export default Welcome;
