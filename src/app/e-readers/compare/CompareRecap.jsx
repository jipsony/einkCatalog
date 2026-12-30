"use client";
import React, { useState } from "react";

import {
  Box,
  Card,
  Heading,
  List,
  Button,
  ButtonGroup,
} from "@chakra-ui/react";
import { allFeatures } from "@/resources/sections";
import screenTypeRanking from "@/resources/screenTypeRanking.json" with { type: "json" };
import { compareColorsRender, compareOrder } from "@/lib/compare/compare";
import { arrowIcons } from "./CompareKeyValueIcon";
import ItemCard from "@/components/itemCards/ItemCard";

export default function CompareRecap(props) {
  const [isActive, setIsActive] = useState(true);

  const parseMemoryToMB = (memory) => {
    if (!memory) return null;
    const str = String(memory).trim();
    const match = str.match(/([\d.]+)\s*(KB|MB|GB|TB|B)?/i);
    if (!match) return null;
    const value = parseFloat(match[1]);
    const unit = (match[2] || "MB").toUpperCase();
    if (unit === "TB") return value * 1024 * 1024;
    if (unit === "GB") return value * 1024;
    if (unit === "KB") return value / 1024;
    if (unit === "B") return value / 1024 / 1024;
    return value;
  };

  const formatMemoryDiff = (diffMB) => {
    if (diffMB >= 1024) {
      const gb = diffMB / 1024;
      return `${Number.isInteger(gb) ? gb : gb.toFixed(1)} GB`;
    }
    return `${Number.isInteger(diffMB) ? diffMB : diffMB.toFixed(0)} MB`;
  };

  // "1.2 GHz | 2 cores" => clock speed multiplied by the number of cores
  const parseCpuScore = (cpu) => {
    if (!cpu) return null;
    const str = String(cpu);
    const clock = str.match(/([\d.]+)\s*(GHz|MHz)/i);
    if (!clock) return null;
    const ghz =
      clock[2].toLowerCase() === "mhz"
        ? parseFloat(clock[1]) / 1000
        : parseFloat(clock[1]);
    const cores = str.match(/(\d+)\s*cores?/i);
    return ghz * (cores ? parseInt(cores[1]) : 1);
  };

  const parseResolution = (resolution) => {
    const [w, h] = String(resolution ?? "")
      .split("x")
      .map((v) => parseFloat(v));
    if (!w || !h) return null;
    return w * h;
  };

  const a = props?.compareInfo;
  const b = props?.compareWithInfo;

  const itsStartText = (isFirstRow, withIs = true) => {
    if (isFirstRow) return `The ${a?.name}${withIs ? " is" : ""} `;
    else return `It${withIs ? "'s" : ""} `;
  };

  const itHasStartText = (isFirstRow, withIs = true) => {
    if (isFirstRow) return `The ${a?.name}${withIs ? " has" : ""} `;
    else return `It${withIs ? " has" : ""} `;
  };

  const itRunsStartText = (isFirstRow) => {
    return isFirstRow ? `The ${a?.name} runs` : "It runs";
  };

  const toEndText = (isFirstRow) => {
    return isFirstRow ? ` to the ${b?.name}` : "";
  };

  const asEndText = (isFirstRow) => {
    return isFirstRow ? ` as the ${b?.name}` : "";
  };

  const thanEndText = (isFirstRow) => {
    return isFirstRow ? ` than the ${b?.name}` : "";
  };

  const comparedToEndText = (isFirstRow) => {
    return isFirstRow ? ` compared to the ${b?.name}` : "";
  };

  const startsWithAVowel = (text) => {
    if (!text || text.length <= 0) return false;
    return ["a", "o", "i", "u", "e"].includes(text[0].toLowerCase());
  };

  const computePercentageDiff = (aValue, bValue) => {
    if (!aValue || !bValue || isNaN(aValue) || isNaN(bValue)) return null;
    return Math.abs(((bValue - aValue) / bValue) * 100);
  };

  const aCpuScore = parseCpuScore(a?.cpu);
  const bCpuScore = parseCpuScore(b?.cpu);
  const performanceDifference =
    aCpuScore && bCpuScore ? ((aCpuScore - bCpuScore) / bCpuScore) * 100 : NaN;

  const aFeatures = allFeatures?.filter((r) => a[r?.attribute] === true);
  const aFeaturesLabels = aFeatures?.map((r) => r?.label);
  const bFeatures = allFeatures?.filter((r) => b[r?.attribute] === true);
  const bFeaturesLabels = bFeatures?.map((r) => r?.label);

  const generateFeaturesText = (featuresList, isFirstRow, type) => {
    if (!Array.isArray(featuresList) || featuresList.length === 0) return null;
    const count = featuresList.length;
    let quantity;
    if (count >= 7) quantity = "a lot of";
    else if (count >= 4) quantity = "many";
    else if (count > 2) quantity = "a few";
    else if (count === 2) quantity = "two";
    else quantity = "one";

    const featureWord = count === 1 ? "feature" : "features";
    const verb = type === "lacks" ? "lacks" : "has";
    const suffix =
      type === "lacks"
        ? `${featureWord} that the ${b?.name} has`
        : `additional ${featureWord}${comparedToEndText(isFirstRow)}`;

    const displayed = featuresList
      ?.map((r, idx) =>
        featuresList?.length > 1 && idx === featuresList?.length - 1
          ? `and ${r}`
          : r,
      )
      .slice(0, 4)
      .join(", ");

    const ellipsis = count > 4 ? "..." : "";
    const subject = isFirstRow ? `The ${a?.name}` : "It";
    const positivity = type === "lacks" ? "negative" : "positive";

    if (count <= 4) {
      return {
        render: (
          <>
            {subject} {verb} {quantity} {suffix}: <b>{displayed}</b>
          </>
        ),
        positivity,
      };
    }

    return {
      render: (
        <>
          {subject} {verb} {quantity} {suffix}, such as{" "}
          <b>
            {displayed}
            {ellipsis}
          </b>
        </>
      ),
      positivity,
    };
  };

  const differences = [
    // Price
    // {
    //   text: (isFirstRow) => {
    //     const priceA = parseFloat(a?.price);
    //     const priceB = parseFloat(b?.price);
    //     const priceDiff = computePercentageDiff(priceA, priceB);
    //     if (priceDiff === null || priceDiff < 5) return null;

    //     const isCheaper = priceA < priceB;
    //     return {
    //       render: (
    //         <>
    //           {itsStartText(isFirstRow)} around{" "}
    //           <b>
    //             {Math.round(priceDiff)}% {isCheaper ? "cheaper" : "pricier"}
    //           </b>
    //           {thanEndText(isFirstRow)}
    //         </>
    //       ),
    //       positivity: isCheaper ? "positive" : "negative",
    //     };
    //   },
    // },
    // Processor comparison
    {
      text: (isFirstRow) => {
        if (isNaN(performanceDifference)) return null;

        if (Math.abs(performanceDifference) < 2) {
          return {
            render: (
              <>
                {itHasStartText(isFirstRow)}{" "}
                <b> about the same processing performance</b>{" "}
                {asEndText(isFirstRow)}
              </>
            ),
            positivity: "equal",
          };
        }
        if (Math.abs(performanceDifference) < 10) {
          return {
            render: (
              <>
                {itHasStartText(isFirstRow)}{" "}
                <b>similar processing performance</b> {toEndText(isFirstRow)}
              </>
            ),
            positivity: "equal",
          };
        }

        const isMore = performanceDifference > 0;
        const abs = Math.abs(performanceDifference);
        let level = "slightly ";
        if (abs >= 50) level = "much ";
        else if (abs >= 25) level = "";

        return {
          render: (
            <>
              {itHasStartText(isFirstRow)} a{" "}
              <b>
                {level}
                {isMore ? "more" : "less"} powerful
              </b>{" "}
              processor{thanEndText(isFirstRow)}
            </>
          ),
          positivity: isMore ? "positive" : "negative",
        };
      },
    },
    // Screen size and resolution
    {
      text: (isFirstRow) => {
        const computeScreenArea = (entry) => {
          const d = parseFloat(entry?.screenSize);
          const ar = entry?.aspectRatio?.replace("~", "");
          if (!d || !ar) return null;
          const [w, h] = ar.split(":").map(Number);
          if (!w || !h) return null;
          const ratio = w / h;
          return (d * d * ratio) / (ratio * ratio + 1);
        };

        const screenAreaA = computeScreenArea(a);
        const screenAreaB = computeScreenArea(b);

        let screenDiff = computePercentageDiff(screenAreaA, screenAreaB);

        let screenJsx = null;
        let screenPositivity = null;
        let hasScreenText = false;
        if (screenDiff >= 3) {
          hasScreenText = true;
          screenDiff = Math.round(screenDiff);
          const isBigger = screenAreaA > screenAreaB;
          screenPositivity = isBigger ? "positive" : "negative";
          screenJsx = (
            <>
              {itHasStartText(isFirstRow)} a{" "}
              <b>
                {screenDiff}% {isBigger ? "bigger" : "smaller"}
              </b>{" "}
              screen{thanEndText(isFirstRow)}
            </>
          );
        }

        const resolutionA = parseResolution(a?.resolution);
        const resolutionB = parseResolution(b?.resolution);

        let resJsx = null;
        let resPositivity = null;
        let resDiff = computePercentageDiff(resolutionA, resolutionB);
        if (resDiff >= 3) {
          const isResFirstRow = isFirstRow && !hasScreenText;
          resDiff = Math.round(resDiff);
          const isHigher = resolutionA > resolutionB;
          resPositivity = isHigher ? "positive" : "negative";
          resJsx = (
            <>
              {hasScreenText ? (
                ", and a "
              ) : (
                <>{itHasStartText(isResFirstRow)} a </>
              )}
              <b>
                {resDiff}% {isHigher ? "higher" : "lower"}
              </b>{" "}
              resolution
              {hasScreenText ? "" : thanEndText(isResFirstRow)}
            </>
          );
        }

        if (screenJsx || resJsx) {
          return {
            render: (
              <>
                {screenJsx}
                {resJsx}
              </>
            ),
            positivity: resPositivity ?? screenPositivity,
          };
        }
        return null;
      },
    },
    // Size and weight
    {
      text: (isFirstRow) => {
        const areaA = parseFloat(a?.dimensionsL) * parseFloat(a?.dimensionsH);
        const areaB = parseFloat(b?.dimensionsL) * parseFloat(b?.dimensionsH);
        let sizeDiff = computePercentageDiff(areaA, areaB);

        let sizeJsx = null;
        let sizePositivity = null;
        let hasSizeText = false;
        if (sizeDiff >= 1) {
          hasSizeText = true;
          sizeDiff = Math.round(sizeDiff);
          const isBigger = areaA > areaB;
          sizePositivity = isBigger ? "negative" : "positive";
          sizeJsx = (
            <>
              {itsStartText(isFirstRow)}
              {" around "}
              <b>
                {sizeDiff}% {isBigger ? "bigger" : "smaller"}
              </b>
              {thanEndText(isFirstRow)}
            </>
          );
        }

        const weightA = parseFloat(a?.weight);
        const weightB = parseFloat(b?.weight);

        let weightJsx = null;
        let weightPositivity = null;
        let weightDiff = computePercentageDiff(weightA, weightB);
        if (weightDiff >= 1) {
          const isWeightFirstRow = isFirstRow && !hasSizeText;
          weightDiff = Math.round(weightDiff);
          const isHeavier = weightA > weightB;
          weightPositivity = isHeavier ? "negative" : "positive";
          weightJsx = (
            <>
              {hasSizeText ? ", and " : itsStartText(isWeightFirstRow)}{" "}
              <b>
                {weightDiff}% {isHeavier ? "heavier" : "lighter"}
              </b>
              {thanEndText(isWeightFirstRow)}
            </>
          );
        }

        if (sizeJsx || weightJsx) {
          let positivity = "neutral";

          if (!sizePositivity || !weightPositivity)
            positivity = sizePositivity || weightPositivity;
          if (sizePositivity === weightPositivity) {
            positivity = sizePositivity;
          }

          return {
            render: (
              <>
                {sizeJsx}
                {weightJsx}
              </>
            ),
            positivity,
          };
        }
        return null;
      },
    },

    // Battery
    {
      text: (isFirstRow) => {
        const batteryA = parseFloat(a?.battery);
        const batteryB = parseFloat(b?.battery);
        const batteryDiff = computePercentageDiff(batteryA, batteryB);
        if (batteryDiff === null || batteryDiff < 5) return null;

        const isBigger = batteryA > batteryB;
        return {
          render: (
            <>
              {itHasStartText(isFirstRow)} a{" "}
              <b>
                {Math.round(batteryDiff)}% {isBigger ? "bigger" : "smaller"}
              </b>{" "}
              battery{thanEndText(isFirstRow)}
              {/* ({a?.battery} versus {b?.battery}
              ) */}
            </>
          ),
          positivity: isBigger ? "positive" : "negative",
        };
      },
    },
    // Storage
    {
      text: (isFirstRow) => {
        const storageA = parseMemoryToMB(a?.storage);
        const storageB = parseMemoryToMB(b?.storage);
        if (!storageA || !storageB || storageA === storageB) return null;

        return {
          render: (
            <>
              {itHasStartText(isFirstRow)} <b>{a?.storage?.trim()}</b> of
              storage, versus <b>{b?.storage?.trim()}</b>
            </>
          ),
          positivity: storageA > storageB ? "positive" : "negative",
        };
      },
    },

    // RAM
    {
      text: (isFirstRow) => {
        const ramA = parseMemoryToMB(a?.ram);
        const ramB = parseMemoryToMB(b?.ram);
        if (!ramA || !ramB || ramA === ramB) return null;

        const isMore = ramA > ramB;
        return {
          render: (
            <>
              {itHasStartText(isFirstRow)} <b>{isMore ? "more" : "less"}</b> RAM
              ({a?.ram?.trim()} vs. {b?.ram?.trim()})
            </>
          ),
          positivity: isMore ? "positive" : "negative",
        };
      },
    },

    // Operating system
    // {
    //   text: (isFirstRow) => {
    //     const aOs = a?.operatingSystem?.trim();
    //     const bOs = b?.operatingSystem?.trim();

    //     if (aOs && bOs && aOs !== bOs) {
    //       return {
    //         render: (
    //           <>
    //             {itRunsStartText(isFirstRow)} on <b>{aOs}</b>, versus{" "}
    //             <b>{bOs}</b>
    //           </>
    //         ),
    //         positivity: "neutral",
    //       };
    //     }
    //     return null;
    //   },
    // },

    // Screen technology
    {
      text: (isFirstRow) => {
        const aType = a?.screenType;
        const bType = b?.screenType;
        if (!aType || !bType || aType === bType) return null;

        const ranking = compareOrder(screenTypeRanking, aType, bType, false);
        let positivity = "neutral";
        if (ranking > 0) positivity = "positive";
        else if (ranking < 0) positivity = "negative";

        return {
          render: (
            <>
              {itHasStartText(isFirstRow)} a{startsWithAVowel(aType) ? "n" : ""}{" "}
              <b>{aType}</b> screen, versus <b>{bType}</b>
            </>
          ),
          positivity,
        };
      },
    },
    // has additional features
    {
      text: (isFirstRow) => {
        const additionalFeatures = aFeatures
          ?.filter(
            (r) =>
              !bFeaturesLabels?.includes(r.label) && b[r?.attribute] !== "?",
          )
          ?.map((r) => r?.label);
        return generateFeaturesText(
          additionalFeatures,
          isFirstRow,
          "additional",
        );
      },
    },
    // lacks features
    {
      text: (isFirstRow) => {
        const lackingFeatures = bFeatures
          ?.filter(
            (r) =>
              !aFeaturesLabels?.includes(r.label) && a[r?.attribute] !== "?",
          )
          ?.map((r) => r?.label);
        return generateFeaturesText(lackingFeatures, isFirstRow, "lacks");
      },
    },
  ];

  const renderBulletPoint = (diff) => {
    let color;
    let symbol;

    if (diff?.positivity === "positive") {
      const Icon = arrowIcons.green;
      color = compareColorsRender.green;
      symbol = <Icon size={10} />;
    } else if (diff?.positivity === "negative") {
      const Icon = arrowIcons.red;
      color = compareColorsRender.red;
      symbol = <Icon size={10} />;
    } else if (diff?.positivity === "equal") {
      const Icon = arrowIcons.yellow;
      color = compareColorsRender.yellow;
      symbol = <Icon size={10} />;
    } else {
      color = "var(--appColorDarkGrey)";
      symbol = <Box as="span">&bull;</Box>;
    }
    return (
      <Box
        as="span"
        color={color}
        fontWeight="bold"
        mr="0.5rem"
        minW="1rem"
        fontSize={"17px"}
        maxHeight={"1rem"}
      >
        {symbol}
      </Box>
    );
  };

  // The first line that produces text introduces the device by name
  let isFirstRowPending = true;
  const rows = differences
    ?.map((r) => {
      const diff = r?.text(isFirstRowPending);
      if (!diff?.render) return null;
      isFirstRowPending = false;
      return diff;
    })
    ?.filter(Boolean);

  return (
    <ItemCard
      variant={"outline"}
      borderColor={"var(--appColorDarkGrey)!important"}
      backgroundColor={"var(--appColorCardBackground)"}
      p={0}
      overflow="hidden"
      mb="2rem"
    >
      <ButtonGroup
        variant={"outline"}
        borderBottomWidth={isActive && "1px"}
        borderBottomColor={"var(--appColorDarkGrey)!important"}
        borderBottomRadius={0}
        textAlign={"left"}
        alignContent={"flex-start"}
        attached
        justifyContent="space-between"
        width={"100%"}
        color={"var(--appColorCardBackgroundInvert)!important"}
        z
      >
        <Button
          textAlign={"left"}
          alignContent={"flex-start"}
          onClick={() => setIsActive(!isActive)}
          justifyContent={"flex-start"}
          m={0}
          variant={"ghost"}
          flexGrow={1}
        >
          <Heading size={"md"} className="appHeaderLink">
            {" "}
            Main Differences
          </Heading>
        </Button>
      </ButtonGroup>

      {/* <Button
        variant="plain"
        onClick={() => setIsActive(!isActive)}
        justifyContent={"flex-start"}
        borderBottomWidth={isActive ? "1px" : "0"}
        borderBottomColor={"var(--appColorDarkGrey)"}
        borderBottomRadius={0}
        color={"var(--appColorCardBackgroundInvert)"}
        width={"100%"}
        m={0}
      >
        <Heading as="span" size={"md"} className="appHeader">
          Main Differences
        </Heading>
      </Button> */}
      {isActive && (
        <List.Root as="ul" listStyle="none" m={0} my="1rem" px={"2rem"}>
          {rows.map((diff, idx) => (
            <List.Item
              key={`${idx}-${diff.positivity}`}
              display="flex"
              alignItems="baseline"
              lineHeight={"20px"}
            >
              {renderBulletPoint(diff)}
              <Box as="span">{diff.render}</Box>
            </List.Item>
          ))}
        </List.Root>
      )}
    </ItemCard>
  );
}
