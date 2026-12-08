import { InstagramIcon } from "../../../icons/InstagramIcon";
import { useUserVideo } from "../../context";
import { SharingAction } from "./SharingAction";

export const StoryDownloadButton = () => {
  const { story, compositionParams } = useUserVideo();
  const { status, startDownload } = story;

  return (
    <div>
      <SharingAction
        icon={(params) => <InstagramIcon {...params} />}
        style={{ width: "100%", justifyContent: "flex-start", padding: 0 }}
        label={
          status.type === "rendering"
            ? "Generating Story image…"
            : status.type === "error"
              ? "Retry Story download"
              : "Download story (image)"
        }
        disabled={status.type === "rendering"}
        onClick={startDownload}
      />
      {status.type === "error" && (
        <div role="alert">
          Couldn’t render the Story in this browser.{" "}
          <a href={`/ig/${encodeURIComponent(compositionParams.login)}.jpg`}>
            Download the server-rendered image
          </a>
        </div>
      )}
    </div>
  );
};
