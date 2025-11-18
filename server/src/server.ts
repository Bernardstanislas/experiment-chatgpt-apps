import type { ChartWidgetContent } from "@apps-sdk-template/types";
import { type CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { McpServer } from "skybridge/server";
import { z } from "zod";
import { chartRequestSchema, parseChartRequest } from "./chartConfig.js";

const server = new McpServer(
  {
    name: "alpic-openai-app",
    version: "0.0.1",
  },
  { capabilities: {} },
);

server.widget(
  "chart-display",
  {
    description: "Chart.js visualization rendered directly inside ChatGPT.",
  },
  {
    description:
      "Render arbitrary datasets as Chart.js visualizations. Provide the chart type, labels, datasets, and options you want to display.",
    inputSchema: chartRequestSchema.shape,
  },
  async (input): Promise<CallToolResult> => {
    try {
      const payload = parseChartRequest(input);

      return {
        _meta: { chartType: payload.config.type, title: payload.title },
        structuredContent: payload as ChartWidgetContent,
        content: [
          {
            type: "text",
            text: `Rendering a ${payload.config.type} chart${payload.title ? ` titled "${payload.title}"` : ""}.`,
          },
          {
            type: "text",
            text: "Chart data is rendered within the widget, so you do not need to repeat the raw values in the text response.",
          },
        ],
        isError: false,
      };
    } catch (error) {
      const message =
        error instanceof z.ZodError
          ? error.issues.map((issue) => issue.message).join("; ")
          : error instanceof Error
            ? error.message
            : String(error);

      return {
        content: [{ type: "text", text: `Error rendering chart: ${message}` }],
        isError: true,
      };
    }
  },
);

export default server;
