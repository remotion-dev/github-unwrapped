import { YEAR_TO_REVIEW } from "../year.js";

export const issuesQuery = (login: string) => {
  const filters = `author:${login} created:${YEAR_TO_REVIEW}-01-01..${YEAR_TO_REVIEW}-12-31`;
  return `{
    openIssues: search(type: ISSUE, query: "is:issue ${filters} is:open") { issueCount }
    closedIssues: search(type: ISSUE, query: "is:issue ${filters} is:closed") { issueCount }
    pullRequests: search(type: ISSUE, query: "is:pr ${filters}") { issueCount }
  }`;
};

export type IssuesQueryResponse = {
  openIssues: { issueCount: number };
  closedIssues: { issueCount: number };
  pullRequests: { issueCount: number };
};
