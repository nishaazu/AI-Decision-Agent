import React from 'react';
import { DecisionOutput, Task, Alert } from '../types';
import { AlertTriangle, CheckCircle, ShieldAlert, Truck } from 'lucide-react';

interface Props {
  results: DecisionOutput;
  loading: boolean;
}

const ResultsPanel: React.FC<Props> = ({ results, loading }) => {
  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12 text-gray-400 animate-pulse">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p>Analyzing compliance status...</p>
        <p className="text-sm">Consulting Gemini Agent Logic...</p>
      </div>
    );
  }

  if (!results) return null;

  const isBranchB = results.decision_path === 'BRANCH_B_NO_RENEWAL';

  return (
    <div className="space-y-6">
      {/* Header Decision */}
      <div className={`p-4 rounded-lg border-l-4 ${isBranchB ? 'bg-red-50 border-red-500' : 'bg-yellow-50 border-yellow-500'}`}>
        <div className="flex justify-between items-start">
            <div>
                <h3 className={`text-lg font-bold ${isBranchB ? 'text-red-900' : 'text-yellow-900'}`}>
                Decision: {isBranchB ? 'NON_COMPLIANT' : 'PENDING_RENEWAL'}
                </h3>
                <p className="text-sm mt-1 text-gray-700">
                    Policy: <span className="font-semibold">{results.use_policy} USE</span>
                </p>
            </div>
            {isBranchB ? <ShieldAlert className="text-red-600" /> : <AlertTriangle className="text-yellow-600" />}
        </div>
      </div>

      {/* AI Reasoning */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-10">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
                <path d="M12 6v6l4 2" />
            </svg>
        </div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            ✨ Gemini Analysis
        </h4>
        <p className="text-gray-800 text-sm italic leading-relaxed">
            "{results.reasoning}"
        </p>
      </div>

      {/* Generated Tasks */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Automated Tasks</h4>
        <div className="space-y-2">
            {results.tasks_created.map((task, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md hover:border-blue-300 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${task.priority === 'CRITICAL' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                        <span className="text-sm font-medium text-gray-700">{task.title}</span>
                    </div>
                    <span className="text-xs text-gray-400">Due: {task.due_date}</span>
                </div>
            ))}
        </div>
      </div>

      {/* Alerts */}
      {results.alerts_created.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">System Alerts</h4>
            {results.alerts_created.map((alert, idx) => (
                 <div key={idx} className="p-3 bg-gray-50 border border-gray-200 rounded-md text-xs font-mono text-gray-600 whitespace-pre-line">
                    {alert.message}
                 </div>
            ))}
          </div>
      )}

      {/* Alternatives (Branch B Only) */}
      {isBranchB && results.alternative_suppliers.length > 0 && (
        <div>
             <h4 className="text-sm font-semibold text-red-700 mb-3 flex items-center gap-2">
                <Truck size={16} /> Alternative Suppliers Found
             </h4>
             <div className="grid grid-cols-1 gap-2">
                {results.alternative_suppliers.map((alt, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-white border border-gray-200 rounded-md shadow-sm">
                        <div>
                            <p className="text-sm font-medium text-gray-900">{alt.name}</p>
                            <p className="text-xs text-gray-500">{alt.material_name}</p>
                        </div>
                        <div className="text-right">
                             <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                Valid: {alt.expiry_date}
                             </span>
                        </div>
                    </div>
                ))}
             </div>
        </div>
      )}
    </div>
  );
};

export default ResultsPanel;