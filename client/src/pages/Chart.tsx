import { LineChart, Clock3 } from "lucide-react";

const Chart = () => {
  return (
    <div className="flex min-h-[500px] flex-col items-center justify-center rounded-xl border border-line bg-panel">

      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-panel-raised">
        <LineChart 
          size={42}
          className="text-amber"
        />
      </div>

      <h1 className="font-display text-4xl font-semibold text-ink">
        Charts Under Development
      </h1>

      <p className="mt-3 text-muted">
        Advanced charts, indicators and technical analysis are coming soon.
      </p>

      <div className="mt-6 flex items-center gap-2 text-sm text-muted">
        <Clock3 size={16}/>
        Stay tuned
      </div>

    </div>
  )
}

export default Chart