import { prefix } from '../../utils/data';
import { videoFitCss } from '../../utils/videoFit';
import { posterFitCss } from '../../utils/posterFit';
import { cssSafeId } from '../../../../Components/Common/utils/cssSafeId';
import { sanitizeStyleTag } from '../../../../Components/Common/utils/sanitizeStyleTag';
import { cssSafeAttributes } from '../../../../Components/Common/utils/cssSafeAttributes';
import { safeColor, safeLength } from '../../../../Components/Common/utils/cssValue';

const Style = ({ attributes: rawAttributes, id: rawId }) => {
	const id = cssSafeId(rawId);
	const attributes = cssSafeAttributes(rawAttributes);
	const { posterFit, posterPosition, videoFit } = attributes;
	const width = safeLength(attributes.width, "100%");
	const radius = safeLength(attributes.radius, "0px");
	const accentColor = safeColor(attributes.accentColor);

	return (
    <style
      dangerouslySetInnerHTML={{
        __html: sanitizeStyleTag(`
		#${id} .${prefix}{
			width: ${["0px", "0%", "0em"].includes(width) ? "100%" : width};
			${accentColor ? `--plyr-color-main: ${accentColor};` : ""}
			border-radius: ${radius};
			overflow: hidden;
		}
		#${id} .${prefix} .plyr,
		#${id} .${prefix} .vpbp-video-wrapper {
			border-radius: ${radius};
		}
		${videoFitCss(`#${id} .${prefix} `, videoFit)}
		${posterFitCss(`#${id} .${prefix} .plyr__poster, #${id} .${prefix} .vpbp-provider-player__poster-img`, posterFit, posterPosition)}
		#${id} .${prefix} .plyr__video-wrapper {
			overflow: hidden !important;
			border-radius: ${radius};
		}
		`.replace(/\s+/g, " ")),
      }}
    />
  );
}
export default Style;