import { Spinner } from "@/components/ui/shadcn-io/spinner";
import "@/index.css";
import { useCallback, useMemo, useState } from "react";
import { mountWidget, useOpenAiGlobal, useToolOutput } from "skybridge/web";
import ChartCanvas from "./components/atoms/ChartCanvas";
import ChartHeader from "./components/molecules/ChartHeader";
import type { ChartWidgetConfig, ChartWidgetContent } from "./types";

const useChartConfig = (payload: ChartWidgetContent | null): ChartWidgetConfig | null => {
  return useMemo(() => {
    if (!payload) {
      return null;
    }

    return {
      ...payload.config,
      options: {
        ...payload.config.options,
        plugins: {
          ...payload.config.options?.plugins,
          title: payload.title
            ? {
                display: true,
                text: payload.title,
                ...payload.config.options?.plugins?.title,
              }
            : payload.config.options?.plugins?.title,
        },
      },
    } as ChartWidgetConfig;
  }, [payload]);
};

function ChartWidget() {
  const chartPayload = useToolOutput() as ChartWidgetContent | null;
  const chartConfig = useChartConfig(chartPayload);
  const [renderError, setRenderError] = useState<string | null>(null);

  const displayMode = useOpenAiGlobal("displayMode");
  const isFullscreen = displayMode === "fullscreen";
  const toggleDisplayMode = useCallback(() => {
    window.openai?.requestDisplayMode({ mode: isFullscreen ? "inline" : "fullscreen" });
  }, [isFullscreen]);

  if (!chartPayload || !chartConfig) {
    return (
      <div className="flex min-h-[12rem] items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white/70">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-slate-100 p-6 shadow-2xl">
      <ChartHeader
        title={chartPayload.title}
        description={chartPayload.description}
        chartType={chartPayload.config.type}
        isFullscreen={isFullscreen}
        onToggleDisplayMode={toggleDisplayMode}
      />
      <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-inner">
        {renderError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm font-semibold text-rose-600">Unable to render chart</p>
            <p className="text-xs text-slate-500">{renderError}</p>
          </div>
        ) : (
          <ChartCanvas config={chartConfig} onError={setRenderError} />
        )}
      </div>
    </div>
  );
}

export default ChartWidget;

mountWidget(<ChartWidget />);
