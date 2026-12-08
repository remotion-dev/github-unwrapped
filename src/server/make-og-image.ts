import {
  renderStillOnLambda,
  speculateFunctionName,
} from "@remotion/lambda/client";
import type { ProfileStats } from "../config.js";
import { DISK, RAM, TIMEOUT, computeSocialImageProps } from "../config.js";
import { SITE_NAME } from "../helpers/year.js";
import { getIgStory, getOgImage, saveIgStory, saveOgImage } from "./db.js";
import { getRandomRegion } from "./render.js";

export const makeOrGetOgImage = async (profileStats: ProfileStats) => {
  const ogImage = await getOgImage(profileStats.username);
  if (ogImage) {
    return ogImage.url;
  }

  const functionName = speculateFunctionName({
    diskSizeInMb: DISK,
    memorySizeInMb: RAM,
    timeoutInSeconds: TIMEOUT,
  });

  const region = getRandomRegion();

  const { url } = await renderStillOnLambda({
    composition: "og-image",
    functionName,
    imageFormat: "jpeg",
    serveUrl: SITE_NAME,
    inputProps: computeSocialImageProps(profileStats),
    privacy: "public",
    region,
    jpegQuality: 100,
  });
  await saveOgImage({ url, username: profileStats.username });

  return url;
};

export const makeOrGetIgStory = async (profileStats: ProfileStats) => {
  const ogImage = await getIgStory(profileStats.username);
  if (ogImage) {
    return ogImage.url;
  }

  const functionName = speculateFunctionName({
    diskSizeInMb: DISK,
    memorySizeInMb: RAM,
    timeoutInSeconds: TIMEOUT,
  });

  const region = getRandomRegion();

  const { url } = await renderStillOnLambda({
    composition: "ig-story",
    functionName,
    imageFormat: "jpeg",
    serveUrl: SITE_NAME,
    inputProps: computeSocialImageProps(profileStats),
    privacy: "public",
    region,
    jpegQuality: 100,
  });
  await saveIgStory({ url, username: profileStats.username });

  return url;
};
