import React from 'react';
import type { Client } from '../../types';

// Since we are using CDN, we have to declare the global variable
declare const Recharts: any;

interface ClientChartProps {
  clients: Client[];
}

export const ClientChart: React.FC<ClientChartProps> = ({ clients }) => {
  // Add a check to ensure the Recharts library has loaded from the CDN.
  if (typeof Recharts === 'undefined') {
    return (
      <div className="bg-white dark:bg-dark-card p-6 rounded-lg shadow-md h-96 flex items-center justify-center">
        <p className="text-slate-500 dark:text-slate-400">Loading chart component...</p>
      </div>
    );
  }
    
  const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = Recharts;

  const data = clients
    .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
    .map(client => ({
      name: client.company.length > 15 ? client.company.substring(0, 12) + '...' : client.company,
      'Contract Value': client.contract_value || 0,
      'Domain Ranking': client.domain_ranking || 0
    }));

  return (
    <div className="bg-white dark:bg-dark-card p-6 rounded-lg shadow-md h-96">
        <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-200">Client Contract Values & Domain Ranking</h3>
        {clients.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
            data={data}
            margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 50,
            }}
            >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.3)" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} stroke="#64748b"/>
            <YAxis yAxisId="left" orientation="left" stroke="#0ea5e9" />
            <YAxis yAxisId="right" orientation="right" stroke="#64748b" />
            <Tooltip
                contentStyle={{
                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                    borderColor: '#334155',
                    color: '#f1f5f9',
                }}
            />
            <Legend wrapperStyle={{ paddingTop: '40px' }} />
            <Bar yAxisId="left" dataKey="Contract Value" fill="#0ea5e9" />
            <Bar yAxisId="right" dataKey="Domain Ranking" fill="#64748b" />
            </BarChart>
        </ResponsiveContainer>
        ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
                No client data to display.
            </div>
        )}
    </div>
  );
};