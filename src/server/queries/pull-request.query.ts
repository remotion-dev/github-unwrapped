export const pullRequestQuery = (cursor: string | null) => `
  pullRequests(first: 100, orderBy: { field: CREATED_AT, direction: DESC } ${
    cursor ? `, after: "${cursor}"` : ""
  }) {
    nodes {
      createdAt
    }
    pageInfo {
        startCursor
        endCursor
        hasNextPage
    }
  }
`;

export type PullRequestQueryResponse = {
  pullRequests: {
    pageInfo: {
      endCursor: string | null;
      hasNextPage: boolean;
    };
    nodes: Array<{
      createdAt: string;
    }>;
  };
};
