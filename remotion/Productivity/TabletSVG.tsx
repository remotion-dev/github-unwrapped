import React from "react";
import { Img, staticFile } from "remotion";

export const TABLET_BG = "#080817";
export const HANDS_ASSET = staticFile("hands.png");

export const TabletSVG = (props: { readonly style: React.CSSProperties }) => (
  <Img pauseWhenLoading src={HANDS_ASSET} style={props.style} />
);
