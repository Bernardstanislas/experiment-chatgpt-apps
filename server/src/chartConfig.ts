import type {
  ChartRequestPayload,
  ChartWidgetContent,
  ChartWidgetOptions,
  ChartWidgetType,
} from "@apps-sdk-template/types";
import { z } from "zod";

const MAX_LABELS = 50;
const MAX_DATASETS = 8;
const COLOR_PALETTE = ["#2563eb", "#db2777", "#16a34a", "#f97316", "#9333ea", "#0ea5e9", "#eab308", "#14b8a6"];

const chartTypes = [
  "bar",
  "line",
  "pie",
  "doughnut",
  "radar",
  "polarArea",
  "scatter",
  "bubble",
] as const satisfies readonly [ChartWidgetType, ...ChartWidgetType[]];

const hexColor = z
  .string()
  .trim()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Only hexadecimal colors are allowed");

const colorSchema = z.union([hexColor, z.array(hexColor).max(MAX_LABELS)]);

const pointSchema = z
  .object({
    x: z.number().finite(),
    y: z.number().finite(),
    r: z.number().positive().finite().optional(),
  })
  .strict();

const datasetSchema = z
  .object({
    label: z.string().trim().min(1, "Dataset label is required").max(80),
    data: z
      .array(z.union([z.number().finite(), pointSchema]))
      .min(1, "Provide at least one data point")
      .max(MAX_LABELS * 2),
    backgroundColor: colorSchema.optional(),
    borderColor: colorSchema.optional(),
    borderWidth: z.number().min(0).max(10).optional(),
    borderDash: z.array(z.number().min(0)).max(6).optional(),
    fill: z.union([z.boolean(), z.enum(["origin", "start", "end"])]).optional(),
    tension: z.number().min(0).max(1).optional(),
  })
  .strict();

const chartDataSchema = z
  .object({
    labels: z
      .array(z.string().trim().min(1, "Labels cannot be empty"))
      .min(1, "At least one label is required")
      .max(MAX_LABELS),
    datasets: z.array(datasetSchema).min(1, "At least one dataset is required").max(MAX_DATASETS),
  })
  .strict();

const chartConfigSchema = z
  .object({
    type: z.enum(chartTypes),
    data: chartDataSchema,
    options: z.record(z.any()).optional(),
  })
  .strict()
  .superRefine((config, ctx) => {
    const labelCount = config.data.labels.length;

    config.data.datasets.forEach((dataset, index) => {
      const hasCoordinates = dataset.data.some((value) => typeof value === "object");
      if (!hasCoordinates && dataset.data.length !== labelCount) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Each dataset must include a value for every label",
          path: ["data", "datasets", index, "data"],
        });
      }
    });
  });

export const chartRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().min(1).max(320).optional(),
    config: chartConfigSchema,
  })
  .strict();

export type ChartRequestInput = z.infer<typeof chartRequestSchema>;

const cloneJson = <T>(value: T | undefined): T | undefined => {
  if (value === undefined) {
    return undefined;
  }

  return JSON.parse(JSON.stringify(value)) as T;
};

const baseOptions: ChartWidgetOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 450 },
  interaction: { intersect: false, mode: "nearest" },
  plugins: {
    legend: { position: "top", display: true },
    tooltip: { enabled: true },
  },
};

const mergeOptions = (options?: ChartWidgetOptions): ChartWidgetOptions => {
  const target = options ?? {};
  return {
    ...baseOptions,
    ...target,
    interaction: { ...baseOptions.interaction, ...target.interaction },
    animation: { ...baseOptions.animation, ...target.animation },
    plugins: {
      ...baseOptions.plugins,
      ...target.plugins,
      legend: {
        ...baseOptions.plugins?.legend,
        ...target.plugins?.legend,
      },
      tooltip: {
        ...baseOptions.plugins?.tooltip,
        ...target.plugins?.tooltip,
      },
      title: target.plugins?.title,
    },
  };
};

export const parseChartRequest = (input: unknown): ChartWidgetContent => {
  const parsed = chartRequestSchema.parse(input);

  const sanitized: ChartWidgetContent = {
    title: parsed.title,
    description: parsed.description,
      config: {
        type: parsed.config.type as ChartWidgetType,
      data: {
        labels: parsed.config.data.labels.map((label) => label.trim()),
        datasets: parsed.config.data.datasets.map((dataset, index) => {
          const fallbackColor = COLOR_PALETTE[index % COLOR_PALETTE.length];
          return {
            ...dataset,
            backgroundColor: dataset.backgroundColor ?? fallbackColor,
            borderColor: dataset.borderColor ?? fallbackColor,
            borderWidth: dataset.borderWidth ?? 2,
          };
        }),
      },
      options: mergeOptions(cloneJson(parsed.config.options) as ChartWidgetOptions | undefined),
    },
  };

  return sanitized as ChartRequestPayload;
};
