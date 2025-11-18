import { Button } from "@/components/ui/button";
import { Maximize2Icon, Minimize2Icon } from "lucide-react";

type ChartHeaderProps = {
  title?: string;
  description?: string;
  chartType: string;
  isFullscreen: boolean;
  onToggleDisplayMode: () => void;
};

const ChartHeader = ({ title, description, chartType, isFullscreen, onToggleDisplayMode }: ChartHeaderProps) => (
  <div className="flex flex-wrap items-start justify-between gap-4">
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Chart</p>
      <h1 className="text-2xl font-bold text-slate-900">{title ?? "Custom Chart"}</h1>
      {description ? <p className="text-sm text-slate-600">{description}</p> : null}
      <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
        {chartType}
      </span>
    </div>
    <Button
      variant="ghost"
      size="icon"
      aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      onClick={onToggleDisplayMode}
      className="rounded-full border border-slate-200 bg-white/80 text-slate-700 shadow-sm"
    >
      {isFullscreen ? <Minimize2Icon /> : <Maximize2Icon />}
    </Button>
  </div>
);

export default ChartHeader;
