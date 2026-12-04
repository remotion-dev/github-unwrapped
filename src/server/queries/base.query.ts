import { YEAR_TO_REVIEW } from "../year.js";

export const baseQuery = `
avatarUrl
login
contributionsCollection(
	from: "${YEAR_TO_REVIEW}-01-01T00:00:00.000Z"
	to: "${YEAR_TO_REVIEW}-12-31T23:59:59.999Z"
) {
	totalCommitContributions
	restrictedContributionsCount
	totalIssueContributions
	totalCommitContributions
	totalRepositoryContributions
	totalPullRequestContributions
	totalPullRequestReviewContributions
	popularPullRequestContribution {
		pullRequest {
			id
			title
			repository {
				name
				owner {
					login
				}
			}
		}
	}
	contributionCalendar {
		totalContributions
		weeks {
			contributionDays {
			  contributionCount
			  date
			}
		}  
	}
	commitContributionsByRepository {
		contributions {
			totalCount
		}
		repository {
			name
			owner {
				login
			}
			languages(first: 5, orderBy: {field: SIZE, direction: DESC}) {
				edges {
					size
					node {
						color
						name
						id
					}
				}
			}
		}
	}
}
`;

export type BaseQueryResponse = {
  avatarUrl: string;
  login: string;
  contributionsCollection: {
    contributionCalendar: {
      totalContributions: number;
      weeks: {
        contributionDays: {
          contributionCount: number;
          date: string;
        }[];
      }[];
    };
    commitContributionsByRepository: Array<{
      contributions: {
        totalCount: number;
      };
      repository: {
        languages: {
          edges: Array<{
            size: number;
            node: {
              color: string | null;
              name: string;
              id: string;
            };
          }>;
        };
      };
    }>;
  };
};
