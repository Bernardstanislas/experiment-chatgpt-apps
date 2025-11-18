import type { ChartConfiguration, ChartData, ChartDataset, ChartOptions, ChartType } from "chart.js";

export type ChartWidgetType = ChartType;
export type ChartWidgetConfig = ChartConfiguration<ChartType>;
export type ChartWidgetOptions = ChartOptions<ChartType>;
export type ChartWidgetDataset = ChartDataset<ChartType>;
export type ChartWidgetData = ChartData<ChartType>;

export type ChartWidgetContent = {
  title?: string;
  description?: string;
  config: ChartWidgetConfig;
};

export type ChartRequestPayload = ChartWidgetContent;

export type ChartWidgetMeta = {
  chartType: ChartWidgetType;
  title?: string;
};

export type ChartWidgetError = {
  message: string;
};

export type { ChartConfiguration, ChartData, ChartDataset, ChartOptions, ChartType } from "chart.js";
