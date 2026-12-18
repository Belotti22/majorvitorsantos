"use client";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const C = { azul: "#113B62", verde: "#1E8A4C", amarelo: "#F2C230", cinza: "#62676D", linha: "#D9DCE0" };
const tick = { fill: "#62676D", fontSize: 12 };
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const fmtMonth = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]}/${m.slice(2, 4)}`;

export type MonthRow = { month: string; indicacao: number; requerimento: number; projeto_lei: number; outros: number; total: number };

export function MonthlyChart({ data }: { data: MonthRow[] }) {
  return (
    <div className="h-80 w-full" role="img" aria-label="Gráfico de barras empilhadas com as proposições protocoladas por mês e por tipo. A tabela abaixo traz os mesmos dados.">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={C.linha} />
          <XAxis dataKey="month" tickFormatter={fmtMonth} tick={tick} tickLine={false} axisLine={{ stroke: C.linha }} interval="preserveStartEnd" minTickGap={12} />
          <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip labelFormatter={(m) => fmtMonth(String(m))} cursor={{ fill: "rgb(17 59 98 / 0.06)" }} contentStyle={{ borderRadius: 12, borderColor: C.linha, fontSize: 13 }} />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} formatter={(v) => <span style={{ color: "#25282C" }}>{v}</span>} />
          <Bar dataKey="indicacao" name="Indicações" stackId="a" fill={C.azul} />
          <Bar dataKey="requerimento" name="Requerimentos" stackId="a" fill={C.verde} />
          <Bar dataKey="projeto_lei" name="Projetos de lei" stackId="a" fill={C.amarelo} />
          <Bar dataKey="outros" name="Outros" stackId="a" fill={C.cinza} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HBarChart({ data, color = "azul", label }: { data: { label: string; value: number }[]; color?: keyof typeof C; label: string }) {
  const h = Math.max(160, data.length * 34 + 20);
  return (
    <div style={{ height: h }} className="w-full" role="img" aria-label={`${label}. Os valores também estão listados em texto.`}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 28, left: 0, bottom: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="label" width={170} tick={{ ...tick, fill: "#25282C" }} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: "rgb(17 59 98 / 0.06)" }} contentStyle={{ borderRadius: 12, borderColor: C.linha, fontSize: 13 }} formatter={(v) => [v, "Registros"]} />
          <Bar dataKey="value" fill={C[color]} radius={[0, 4, 4, 0]} barSize={18} label={{ position: "right", fill: "#25282C", fontSize: 12 }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
