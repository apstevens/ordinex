import { useEffect, useState } from "react";
import { useDataverse } from "../hooks/useDataverse";
import "../styles/dashboard.css";
import type { Matter } from "../types/matter";

export default function Dashboard() {
  const { call } = useDataverse();

  const [metrics, setMetrics] = useState({
    total: 0,
    newMatter: 0,
    conflict_review: 0,
    active: 0,
    awaiting_external: 0,
    ready_for_billing: 0,
    closed: 0,
  });

  useEffect(() => {
    const loadMetrics = async () => {
      const all = await call("cm_matters?$select=cm_stage");

      const total = all.value.length;

      const newMatter = all.value.filter(
        (m: Matter) => m.cm_stage === 100000000,
      ).length;

      const conflict_review = all.value.filter(
        (m: Matter) => m.cm_stage === 100000001,
      ).length;

      const active = all.value.filter(
        (m: Matter) => m.cm_stage === 100000002,
      ).length;

      const awaiting_external = all.value.filter(
        (m: Matter) => m.cm_stage === 100000003,
      ).length;

      const ready_for_billing = all.value.filter(
        (m: Matter) => m.cm_stage === 100000004,
      ).length;

      const closed = all.value.filter(
        (m: Matter) => m.cm_stage === 100000005,
      ).length;

      setMetrics({
        total,
        newMatter,
        conflict_review,
        active,
        awaiting_external,
        ready_for_billing,
        closed,
      });
    };
    loadMetrics();
  }, [call]);

  return (
    <div className="dashboard-container">
      <h1>Executive Overview</h1>

      <div className="metrics-grid">
        <MetricCard label="Total Matters" value={metrics.total} />
        <MetricCard label="New Matters" value={metrics.newMatter} />
        <MetricCard label="Conflict Review" value={metrics.conflict_review} />
        <MetricCard label="Active Matters" value={metrics.active} />
        <MetricCard
          label="Ready For Billing"
          value={metrics.ready_for_billing}
        />
        <MetricCard
          label="Awaiting External"
          value={metrics.awaiting_external}
        />
        <MetricCard label="Closed" value={metrics.closed} />
      </div>
    </div>
  );
}

function MetricCard({ label, value }: {label: string; value: number}) {
  return (
    <div className="metric-card">
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}
