import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const BAR_COLORS = ['#2563eb', '#10b981'];

/**
 * Reusable responsive bar chart wrapper built on Recharts.
 *
 * @param {object} props
 * @param {Array<object>} props.data - Chart dataset where each item has a `name` key.
 * @param {Array<string>} props.keys - Data keys to render as bars.
 */
export default function Chart({ data, keys }) {
  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="name" fontSize={11} />
          <YAxis fontSize={11} />
          <Tooltip />
          <Legend />
          {keys.map((key, index) => (
            <Bar key={key} dataKey={key} fill={BAR_COLORS[index % BAR_COLORS.length]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
