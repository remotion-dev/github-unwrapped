import { executeGitHubGraphQlQuery } from "./fetch-stats.js";
import type { PullRequestQueryResponse } from "./queries/pull-request.query.js";
import { pullRequestQuery } from "./queries/pull-request.query.js";
import { getQuery } from "./queries/query.js";
import { YEAR_TO_REVIEW } from "./year.js";

export const getMorePullRequests = async ({
  username,
  token,
}: {
  username: string | null;
  token: string;
}) => {
  let done = false;
  let cursor: string | null = null;
  let safety = 0;

  const pullRequestData: Array<{ createdAt: string }> = [];

  while (!done && safety < 20) {
    const data = (await executeGitHubGraphQlQuery({
      username,
      token,
      query: getQuery(username, pullRequestQuery(cursor)),
    })) as PullRequestQueryResponse;

    const prs = data.pullRequests.nodes
      .filter((n) => n.createdAt.startsWith(String(YEAR_TO_REVIEW)))
      .map((n) => ({ createdAt: n.createdAt }));

    done =
      !data.pullRequests.pageInfo.hasNextPage ||
      data.pullRequests.nodes.some(
        (n) => n.createdAt < `${YEAR_TO_REVIEW}-01-01`,
      );

    pullRequestData.push(...prs);
    cursor = data.pullRequests.pageInfo.endCursor;
    safety++;
  }

  return pullRequestData;
};
