import { interpolate } from "remotion";
import type { Hour, ProfileStats } from "../config.js";
import { getMostProductive } from "./commits/commits.js";
import { getTimesOfDay } from "./commits/get-times-of-day.js";
import { getALotOfGithubCommits } from "./commits/github-commits.js";
import {
  executeGitHubGraphQlQuery,
  fetchGitHubGraphQlData,
} from "./fetch-stats.js";
import { getMorePullRequests } from "./get-more-pull-requests.js";
import { getMoreStars } from "./get-more-stars.js";
import type { BaseQueryResponse } from "./queries/base.query.js";
import { baseQuery } from "./queries/base.query.js";
import {
  issuesQuery,
  type IssuesQueryResponse,
} from "./queries/issues.query.js";
import { getQuery } from "./queries/query.js";
import { YEAR_TO_REVIEW } from "./year.js";

const NOT_LANGUAGES = [
  "html",
  "markdown",
  "dockerfile",
  "roff",
  "rich text format",
];

const NOT_LANGUAGES_OBJ = Object.fromEntries(
  NOT_LANGUAGES.map((l) => [l, true]),
);

export const getStatsFromGitHub = async ({
  username,
  token,
  loggedInWithGitHub,
}: {
  username: string | null;
  token: string;
  loggedInWithGitHub: boolean;
}): Promise<ProfileStats | null> => {
  const fetchedAt = Date.now();

  const baseData = (await executeGitHubGraphQlQuery({
    username,
    token,
    query: getQuery(username, baseQuery),
  })) as BaseQueryResponse | null;
  if (baseData === null) {
    return baseData;
  }

  const [commits, morePullRequests, stars, issues] = await Promise.all([
    username
      ? getALotOfGithubCommits(username, token)
      : getALotOfGithubCommits(baseData.login, token),
    getMorePullRequests({ username, token }),
    getMoreStars({ token, username }),
    fetchGitHubGraphQlData({
      token,
      query: issuesQuery(baseData.login),
    }) as Promise<IssuesQueryResponse>,
  ]);

  const acc: Record<string, { color: string | null; value: number }> = {};

  baseData.contributionsCollection.commitContributionsByRepository.forEach(
    (i) => {
      i.repository.languages.edges
        .filter((e) => !NOT_LANGUAGES_OBJ[e.node.name.toLocaleLowerCase()])
        .forEach((l, index) => {
          const score = Math.max(0, 3 - index);

          const multiplier =
            i.contributions.totalCount *
            interpolate(l.size, [0, 3000000], [1, 10], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

          acc[l.node.name] = {
            color: l.node.color,
            value: score * multiplier + (acc[l.node.name]?.value || 0),
          };
        });
    },
  );

  const valuesAddedTogether = Object.values(acc).reduce(
    (a, i) => a + i.value,
    0,
  );

  const topLanguages = Object.entries(acc)
    .sort((a, b) => b[1].value - a[1].value)
    .map((i) => {
      return {
        languageName: i[0],
        color: i[1].color,
        percent: i[1].value / valuesAddedTogether,
      };
    })
    .slice(0, 3);

  const productivity = getMostProductive(commits);

  const bestHours = getTimesOfDay(commits);
  const values = Object.entries(bestHours);
  const most = Math.max(...values.map((v) => v[1]));

  const mostHour = values.find(([, b]) => b === most);

  if (!mostHour) {
    throw new Error("No most hour");
  }

  const graphData = Object.entries(getTimesOfDay(commits)).map(
    ([key, entry]) => {
      return {
        productivity: entry,
        time: Number(key),
      };
    },
  );

  const allDays = baseData.contributionsCollection.contributionCalendar.weeks
    .map((w) => w.contributionDays)
    .flat(1)
    .filter((d) => d.date.startsWith(String(YEAR_TO_REVIEW)));

  let longestStreak = 0;
  let currentStreak = 0;
  for (const day of allDays) {
    if (day.contributionCount > 0) {
      currentStreak++;
    } else {
      longestStreak = Math.max(longestStreak, currentStreak);
      currentStreak = 0;
    }
  }

  return {
    longestStreak,
    totalPullRequests: morePullRequests.length,
    topLanguages,
    totalStars: stars.length,
    totalContributions:
      baseData.contributionsCollection.contributionCalendar.totalContributions,
    closedIssues: issues.closedIssues.issueCount,
    openIssues: issues.openIssues.issueCount,
    fetchedAt,
    loggedInWithGitHub,
    username: baseData.login,
    lowercasedUsername: baseData.login.toLowerCase(),
    bestHours: getTimesOfDay(commits),
    topWeekday: productivity.most,
    topHour: String(mostHour[0]) as Hour,
    graphData,
    contributionData: allDays.map((d) => d.contributionCount),
    sampleStarredRepos: stars.map((s) => ({ name: s.name, author: s.owner })),
    allWeekdays: productivity.days,
  };
};
