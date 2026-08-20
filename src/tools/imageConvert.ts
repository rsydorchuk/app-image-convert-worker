import sharp, { FormatEnum } from "sharp";
import { ToolPlugin } from "./registry.js";

const MAX_INPUT_PIXELS = 40_000_000;

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

export const imageConvert: ToolPlugin = {
  async execute(input, { to }) {
    const contentType = CONTENT_TYPES[to];
    if (contentType === undefined) {
      throw new Error(`unsupported target format: ${to}`);
    }
    const output = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .toFormat(to as keyof FormatEnum)
      .toBuffer();
    return { output, contentType };
  },
};
