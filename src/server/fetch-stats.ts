import type { Request, Response } from "express";
import { StatsRequest } from "../config.js";
import { backendCredentials } from "../helpers/domain.js";
import {
  clearIgStoriesForUsername,
  clearOgImagesForUsername,
  clearRendersForUsername,
  getResetAttempts,
  registerResetAttempt,
} from "./db.js";
import { sendDiscordMessage } from "./discord.js";
import { getStatsFromGitHubOrCache } from "./get-stats-from-github-or-cache.js";

export const fetchGitHubGraphQlData = async ({
  token,
  query,
}: {
  token: string;
  query: string;
}) => {
  const res = await fetch(`https://api.github.com/graphql`, {
    method: "post",
    body: JSON.stringify({ query }),
    headers: {
      Authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
  });
  if (res.status === 401) {
    throw new Error(
      "GitHub could not authenticate the request for your stats. Please try again later.",
    );
  }

  const rateLimit = res.headers.get("x-ratelimit-remaining");

  if (rateLimit && Number(rateLimit) < 1000) {
    sendDiscordMessage(`Rate limit remaining: ${rateLimit}`);
  }

  const response = await res.json();
  if (response.errors) {
    if (
      response.errors?.[0].message?.includes(
        "Could not resolve to a User with the login",
      )
    ) {
      return null;
    }

    throw new Error(JSON.stringify(response.errors[0].message));
  }

  if (!response.data) {
    throw new Error("Unexpected response from GitHub");
  }

  return response.data;
};

export const executeGitHubGraphQlQuery = async ({
  username,
  token,
  query,
}: {
  username: string | null;
  token: string;
  query: string;
}) => {
  const data = await fetchGitHubGraphQlData({ token, query });
  if (data === null) {
    return null;
  }

  return username === null ? data.viewer : data.user;
};

export const statsEndPoint = async (request: Request, response: Response) => {
  if (request.method === "OPTIONS") {
    return response.end();
  }

  try {
    const { username, refreshCache } = StatsRequest.parse(request.body);

    await getStatsFromGitHubOrCache({
      username,
      token: backendCredentials().GITHUB_TOKEN_1,
      refreshCache,
    });

    if (refreshCache) {
      const resetCount = await getResetAttempts(username);
      if (resetCount > 3) {
        throw new Error("Only three reset attempts possible");
      }

      await registerResetAttempt(username);
      await clearRendersForUsername({ username });
      await clearOgImagesForUsername({ username });
      await clearIgStoriesForUsername({ username });
    }

    return response.json({});
  } catch (err) {
    response.json({ error: (err as Error).message });
  }
};
