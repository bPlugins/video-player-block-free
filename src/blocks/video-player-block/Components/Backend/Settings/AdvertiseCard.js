import { __ } from "@wordpress/i18n";
import Button from "../../../../../../../bpl-tools/Components/Button/Button";
import "../../../../../../../bpl-tools/ProControls/AdvertiseCard/style.scss";

const AdvertiseCard = ({ className = "", planLink }) => (
  <div className={`bPlAdvertiseCard ${className} getPro`}>
    <div className="badge">{__("Recommended", "video-player-block")}</div>
    <h4>{__("Go for Pro Plan", "video-player-block")}</h4>
    <p>{__("Video Player Pro adds more players and blocks.", "video-player-block")}</p>
    <Button variant="primary" href={planLink} target="_blank" rel="noopener noreferrer">
      {__("Get Pro Access", "video-player-block")}
    </Button>
  </div>
);

export default AdvertiseCard;
