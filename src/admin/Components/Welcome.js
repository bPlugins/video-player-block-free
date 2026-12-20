import { Overview, GettingStarted, ProAds, Changelog, Info } from "../../../../bpl-tools/Admin/Welcome";

// The shared Welcome page also has a Pro branch; the free plugin only needs the free layout.
const Welcome = (props) => {
  const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel } = props;
  const hasTabs = gettingStarted?.tabs?.length > 0;

  return (
    <div className="bPlDashboardWelcome">
      <div className={`heroRow ${hasTabs ? "" : "singleCol"}`}>
        <Overview {...props} />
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
