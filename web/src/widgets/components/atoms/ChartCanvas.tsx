import type { ChartWidgetConfig } from "@apps-sdk-template/types";
import { Chart, registerables } from "chart.js";
import { useEffect, useMemo, useRef } from "react";

let chartRegistered = false;
if (!chartRegistered) {
  Chart.register(...registerables);
  chartRegistered = true;
}

const cloneConfig = (config: ChartWidgetConfig): ChartWidgetConfig => {
  if (typeof structuredClone === "function") {
    return structuredClone(config);
  }

  return JSON.parse(JSON.stringify(config)) as ChartWidgetConfig;
};

type ChartCanvasProps = {
  config: ChartWidgetConfig;
  onError?: (message: string | null) => void;
};

const ChartCanvas = ({ config, onError }: ChartCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const clonedConfig = useMemo(() => cloneConfig(config), [config]);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    chartRef.current?.destroy();

    try {
      chartRef.current = new Chart(canvasRef.current, clonedConfig);
      onError?.(null);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Unable to render chart");
    }

    return () => {
      chartRef.current?.destroy();
    };
  }, [clonedConfig, onError]);

  return <canvas ref={canvasRef} className="h-full w-full" role="img" aria-label="Chart visualization" />;
};

export default ChartCanvas;
