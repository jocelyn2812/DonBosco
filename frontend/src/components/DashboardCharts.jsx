import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line
} from 'recharts';

const ETAT_LABEL = {
  neuf:         'Neuf',
  bon_etat:     'Bon état',
  use:          'Usé',
  en_panne:     'En panne',
  hors_service: 'Hors service',
};

const ETAT_COLORS = {
  neuf:         '#2e7d52',
  bon_etat:     '#1d5fa8',
  use:          '#b45309',
  en_panne:     '#c0392b',
  hors_service: '#5a6a8a',
};

const TYPE_COLORS = {
  entree:  '#2e7d52',
  sortie:  '#c0392b',
  emprunt: '#b45309',
  retour:  '#1d5fa8',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e2e6f0',
      borderRadius: 8,
      padding: '0.6rem 1rem',
      fontSize: '0.8rem',
      boxShadow: '0 4px 12px rgba(26,39,68,0.1)'
    }}>
      {label && <p style={{ fontWeight: 700, color: '#1a2744', marginBottom: 4 }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill, margin: '2px 0' }}>
          {p.name} : <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const chartCard = {
  background: '#fff',
  border: '1px solid #e2e6f0',
  borderRadius: 10,
  padding: '1.25rem 1.5rem',
  boxShadow: '0 1px 3px rgba(26,39,68,0.08)',
};

const chartTitle = {
  fontSize: '0.9rem',
  fontWeight: 700,
  color: '#1a2744',
  marginBottom: '1rem',
};

// ── Graphique 1 : Stock par domaine (barres) ──────────
export const StockParDomaine = ({ data }) => (
  <div style={chartCard}>
    <p style={chartTitle}>Stock par domaine</p>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={32}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" vertical={false} />
        <XAxis
          dataKey="domaine"
          tick={{ fontSize: 11, fill: '#5a6a8a' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#5a6a8a' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="total"
          name="Quantité"
          fill="#1a2744"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

// ── Graphique 2 : Répartition états (camembert) ───────
export const RepartitionEtats = ({ data }) => {
  const formatted = data.map(d => ({
    ...d,
    name: ETAT_LABEL[d.etat] || d.etat,
    color: ETAT_COLORS[d.etat] || '#999',
  }));

  return (
    <div style={chartCard}>
      <p style={chartTitle}>Répartition par état</p>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={formatted}
            dataKey="total"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            innerRadius={45}
            paddingAngle={3}
          >
            {formatted.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ fontSize: 11, color: '#5a6a8a' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// ── Graphique 3 : Mouvements 30 jours (courbes) ───────
export const Mouvements30j = ({ data }) => {
  if (!data.length) return (
    <div style={chartCard}>
      <p style={chartTitle}>Mouvements — 30 derniers jours</p>
      <p style={{ color: '#8a9ab8', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
        Aucun mouvement sur cette période.
      </p>
    </div>
  );

  return (
    <div style={{ ...chartCard, gridColumn: '1 / -1' }}>
      <p style={chartTitle}>Mouvements — 30 derniers jours</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" vertical={false} />
          <XAxis
            dataKey="jour"
            tick={{ fontSize: 10, fill: '#5a6a8a' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => {
              const d = new Date(v);
              return `${d.getDate()}/${d.getMonth() + 1}`;
            }}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#5a6a8a' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            labelFormatter={v => {
              const d = new Date(v);
              return d.toLocaleDateString('fr-FR');
            }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ fontSize: 11, color: '#5a6a8a', textTransform: 'capitalize' }}>
                {value}
              </span>
            )}
          />
          {['entree', 'sortie', 'emprunt', 'retour'].map(type => (
            <Line
              key={type}
              type="monotone"
              dataKey={type}
              name={type}
              stroke={TYPE_COLORS[type]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};