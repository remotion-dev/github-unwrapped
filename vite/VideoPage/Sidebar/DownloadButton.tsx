import type { CSSProperties } from "react";
import { DownloadIcon } from "../../../icons/DownloadIcon";
import { useUserVideo } from "../../context";
import { downloadFilename } from "../useVideo";
import shadow from "./shadow.module.css";

export const DownloadButton: React.FC<{
  readonly style?: CSSProperties;
  readonly className?: string;
}> = ({ style, className }) => {
  const { status, startDownload } = useUserVideo();
  const classes = [shadow.downloadContainer, className]
    .filter(Boolean)
    .join(" ");
  const label = (
    <span className={shadow.downloadLabel}>
      <DownloadIcon />
      {status.type === "rendering" ? (
        <span>
          Rendering<span className={shadow.desktopVideoWord}> video</span> (
          {status.percent}%)
        </span>
      ) : status.type === "error" ? (
        "Retry download"
      ) : (
        "Download"
      )}
    </span>
  );

  return (
    <div className={classes} style={style}>
      {status.type === "ready" ? (
        <a
          className={shadow.newdownload}
          href={status.url}
          download={downloadFilename}
        >
          {label}
        </a>
      ) : (
        <button
          type="button"
          className={shadow.newdownload}
          onClick={startDownload}
          disabled={status.type === "rendering"}
        >
          {label}
        </button>
      )}
      {status.type === "error" && <div role="alert">{status.message}</div>}
    </div>
  );
};
