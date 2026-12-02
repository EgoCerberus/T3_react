
import {
  AutoAwesomeRounded,
  PublicRounded,
  TerminalRounded,
} from "@mui/icons-material";
export const TYPE_META = {
  PROMPT: {
    label: "PROMPT",
    plural: "PROMPTS",
    color: "#F59E0B",
    rgb: "245, 158, 11",
    Icon: AutoAwesomeRounded,
  },
  LINK: {
    label: "LINK",
    plural: "LINKS",
    color: "#22D3EE",
    rgb: "34, 211, 238",
    Icon: PublicRounded,
  },
  TOOL: {
    label: "TOOL",
    plural: "TOOLS",
    color: "#34D399",
    rgb: "52, 211, 153",
    Icon: TerminalRounded,
  },
};

export const isValidUrl = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const hostOf = (str) => {
  try {
    return new URL(str).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};
