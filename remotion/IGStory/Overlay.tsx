import React from "react";
import { AbsoluteFill } from "remotion";
import type { z } from "zod";
import type { ogImageSchema } from "../../src/config";
import {
  BoxHighlight,
  PinkHighlightBox,
} from "../../vite/HomeBox/BoxHighlight";
import { PANE_BACKGROUND } from "../TopLanguages/Pane";
import { BarChart } from "./BarChart";
import { ContributionGraphic } from "./GraphData";
import { Issues } from "./Issues";
import { Planets } from "./Planets";
import { Stars } from "./Stars";
import { Title } from "./Title";

export const StoryCard: React.FC<{
  readonly children?: React.ReactNode;
  readonly withBackground?: boolean;
}> = ({ children, withBackground = true }) => {
  return (
    <AbsoluteFill
      style={{
        padding: 20,
        backgroundColor: withBackground
          ? "rgba(255, 255, 255, 0.1)"
          : undefined,
        borderRadius: 30,
        border: "1px solid",
        borderColor: withBackground
          ? "rgba(255, 255, 255, 0.1)"
          : "transparent",
      }}
    >
      {withBackground ? (
        <>
          <BoxHighlight />
          <PinkHighlightBox />
        </>
      ) : null}
      <div
        style={{
          background: withBackground ? PANE_BACKGROUND : undefined,
          borderRadius: 10,
          height: "100%",
          width: "100%",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const StoryStats: React.FC<z.infer<typeof ogImageSchema>> = ({
  issues,
  contributionData,
  weekdays,
  pullRequests,
  stars,
  login,
  topLanguage,
  longestStreak,
  totalContributions,
}) => {
  return (
    <>
      <Title login={login} />
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          borderBottom: `1px solid rgb(183, 171, 239)`,
        }}
      >
        <Stars stars={stars} label="Repos starred" icon="stars" />
        <div
          style={{
            width: 1,
            height: 160,
            backgroundColor: "rgb(183, 171, 239)",
          }}
        />
        <Stars stars={pullRequests} label="PRs merged" icon="pulls" />
      </div>
      <Issues issues={issues} />
      {topLanguage ? <Planets topLanguage={topLanguage} /> : null}
      <div
        style={{
          borderBottom: `1px solid rgb(183, 171, 239)`,
        }}
      >
        <BarChart graphData={weekdays} />
      </div>
      <ContributionGraphic
        login={login}
        longestStreak={longestStreak}
        totalContributions={totalContributions}
        graphData={contributionData}
      />
    </>
  );
};
