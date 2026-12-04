import { executeGitHubGraphQlQuery } from "./fetch-stats.js";
import { getQuery } from "./queries/query.js";
import {
  getStarredReposQuery,
  type StarredReposQueryResponse,
} from "./queries/stars.query.js";
import { YEAR_TO_REVIEW } from "./year.js";

export const getMoreStars = async ({
  username,
  token,
}: {
  username: string | null;
  token: string;
}) => {
  let done = false;
  let cursor: string | null = null;
  let safety = 0;

  const pullRequestData: Array<{ name: string; owner: string }> = [];

  while (!done && safety < 10) {
    const data = (await executeGitHubGraphQlQuery({
      username,
      token,
      query: getQuery(username, getStarredReposQuery(cursor)),
    })) as StarredReposQueryResponse;

    const stars = data.starredRepositories.edges
      .filter((n) => n.starredAt.startsWith(String(YEAR_TO_REVIEW)))
      .map((n) => ({ name: n.node.name, owner: n.node.owner.login }));

    done =
      !data.starredRepositories.pageInfo.hasNextPage ||
      data.starredRepositories.edges.some(
        (n) => n.starredAt < `${YEAR_TO_REVIEW}-01-01`,
      );

    pullRequestData.push(...stars);
    cursor = data.starredRepositories.pageInfo.endCursor;
    safety++;
  }

  return pullRequestData;
};
