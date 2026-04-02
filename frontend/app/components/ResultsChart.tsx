"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = [
  "#10b981",
  "#6366f1",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#06b6d4",
  "#84cc16",
];

interface ResultsChartProps {
  options: { text: string; voteCount: number }[];
  totalVotes: number;
}

export function ResultsChart({ options, totalVotes }: ResultsChartProps) {
  const data = options.map((opt, i) => ({
    name: opt.text,
    votes: opt.voteCount,
    pct: totalVotes > 0 ? ((opt.voteCount / totalVotes) * 100).toFixed(1) : "0",
    color: COLORS[i % COLORS.length],
  }));

  return (
    <Card className="border-zinc-800 bg-zinc-900">
      <CardHeader>
        <CardTitle className="text-zinc-100">
          Results{" "}
          <span className="text-sm font-normal text-zinc-400">
            ({totalVotes} total vote{totalVotes !== 1 ? "s" : ""})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {totalVotes === 0 ? (
          <p className="py-4 text-center text-zinc-500">No votes yet</p>
        ) : (
          <>
            <div className="space-y-3">
              {data.map((d, i) => (
                <div key={i}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-zinc-200">{d.name}</span>
                    <span className="text-zinc-400">
                      {d.votes} ({d.pct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${totalVotes > 0 ? (d.votes / totalVotes) * 100 : 0}%`,
                        backgroundColor: d.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#a1a1aa", fontSize: 12 }}
                    axisLine={{ stroke: "#3f3f46" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#a1a1aa", fontSize: 12 }}
                    axisLine={{ stroke: "#3f3f46" }}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#18181b",
                      border: "1px solid #3f3f46",
                      borderRadius: "8px",
                      color: "#fafafa",
                    }}
                  />
                  <Bar dataKey="votes" radius={[4, 4, 0, 0]}>
                    {data.map((d, i) => (
                      <Cell key={i} fill={d.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
