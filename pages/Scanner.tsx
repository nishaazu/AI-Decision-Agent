import React, { useState } from 'react';
import { INITIAL_MATERIALS, findAlternatives } from '../services/mockData';
import { Material, DecisionOutput, RenewalStatus, AgentStatus, AlertSeverity } from '../types';
import { generateDecisionReasoning } from '../services/geminiService';
import DecisionBadge from '../components/DecisionBadge';
import ResultsPanel from '../components/ResultsPanel';
import { Scan, RotateCw, AlertOctagon, CheckSquare } from 'lucide-react';

const Scanner: React.FC = () => {
  const [materials] = useState<Material[]>(INITIAL_MATERIALS);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [analysisResult, setAnalysisResult] = useState<DecisionOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const calculateDaysSinceExpiry = (expiryDate: string): number => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = today.getTime() - expiry.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getDueDate = (days: number) => {
     const date = new Date();
     date.setDate(date.getDate() + days);
     return date.toISOString().split('T')[0];
  };

  const runDecisionLogic = async (material: Material) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setSelectedMaterial(material);

    const daysSinceExpiry = calculateDaysSinceExpiry(material.expiry_date);
    
    // Simulate slight processing delay for effect
    await new Promise(r => setTimeout(r, 600));

    let decision: Partial<DecisionOutput> = {};

    // --- DECISION TREE LOGIC ---
    
    // Check if Safe (Not expired or recently expired but completed)
    if (daysSinceExpiry < 0 && material.renewal_status === RenewalStatus.COMPLETED) {
         decision = {
            decision_path: 'SAFE_NO_ACTION',
            material_new_status: 'SAFE',
            use_policy: 'NORMAL',
            alerts_created: [],
            tasks_created: [],
            alternative_suppliers: []
         };
    } else {
        // Evaluate Branch A conditions
        const isPendingOrInProgress = material.renewal_status === RenewalStatus.PENDING || material.renewal_status === RenewalStatus.IN_PROGRESS;
        
        let submittedRecent = false;
        if (material.renewal_submitted_date) {
            const submitDate = new Date(material.renewal_submitted_date);
            const today = new Date();
            const daysSinceSubmit = Math.ceil((today.getTime() - submitDate.getTime()) / (1000 * 60 * 60 * 24));
            submittedRecent = daysSinceSubmit <= 60;
        }

        // Branch A: Lenient Path
        if (isPendingOrInProgress && submittedRecent) {
             decision = {
                decision_path: 'BRANCH_A_PENDING_RENEWAL',
                material_new_status: 'PENDING_RENEWAL',
                use_policy: 'LIMITED',
                alerts_created: [{
                    severity: AlertSeverity.MEDIUM,
                    message: `🟡 MEDIUM: ${material.material_name} renewal pending.\nSubmitted: ${material.renewal_submitted_date}`
                }],
                tasks_created: [
                    { title: `Monitor renewal: ${material.supplier_name}`, priority: 'MEDIUM', due_date: getDueDate(7) },
                    { title: `Log daily usage: ${material.material_name}`, priority: 'LOW', due_date: getDueDate(1) }
                ],
                alternative_suppliers: []
            };
        } 
        // Branch B: Strict Path
        else {
            const alternatives = findAlternatives(material.category, material.material_name);
            
            decision = {
                decision_path: 'BRANCH_B_NO_RENEWAL',
                material_new_status: 'NON_COMPLIANT',
                use_policy: 'BLOCKED',
                alerts_created: [{
                    severity: AlertSeverity.HIGH,
                    message: `🔴 HIGH: ${material.material_name} NON-COMPLIANT.\nMenus disabled: ${material.affected_menus.map(m => m.menu_name).join(', ')}`
                }],
                tasks_created: [
                    { title: `STOP USE: ${material.material_name}`, priority: 'CRITICAL', due_date: getDueDate(0) },
                    { title: `Engage replacement: ${alternatives[0]?.name || 'Find new'}`, priority: 'HIGH', due_date: getDueDate(3) },
                    { title: `System Update: Disable ${material.material_name}`, priority: 'HIGH', due_date: getDueDate(7) }
                ],
                alternative_suppliers: alternatives
            };
        }
    }

    // Call Gemini for Reasoning
    const reasoning = await generateDecisionReasoning(material, decision);

    setAnalysisResult({
        ...decision as DecisionOutput,
        reasoning
    });
    
    setIsAnalyzing(false);
  };

  return (
    <div className="flex h-[calc(100vh-80px)] gap-6 p-6">
      {/* LEFT: Material List (Database) */}
      <div className="w-2/3 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                <CheckSquare size={18} /> Raw Materials Database
            </h2>
            <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                {materials.length} Records Found
            </span>
        </div>
        <div className="overflow-y-auto flex-1">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                        <th className="p-4">Material</th>
                        <th className="p-4">Supplier</th>
                        <th className="p-4">Expiry</th>
                        <th className="p-4">Renewal Status</th>
                        <th className="p-4">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {materials.map((m) => {
                        const days = calculateDaysSinceExpiry(m.expiry_date);
                        const isExpired = days > 0;
                        return (
                            <tr key={m.material_id} className={`hover:bg-blue-50 transition-colors ${selectedMaterial?.material_id === m.material_id ? 'bg-blue-50' : ''}`}>
                                <td className="p-4">
                                    <div className="font-medium text-gray-900">{m.material_name}</div>
                                    <div className="text-xs text-gray-400">ID: {m.material_id}</div>
                                </td>
                                <td className="p-4 text-gray-600">{m.supplier_name}</td>
                                <td className="p-4">
                                    <div className={`${isExpired ? 'text-red-600 font-medium' : 'text-green-600'}`}>
                                        {m.expiry_date}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {isExpired ? `${days} days overdue` : 'Valid'}
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className={`inline-flex px-2 py-1 text-xs rounded-full border 
                                        ${m.renewal_status === RenewalStatus.IN_PROGRESS || m.renewal_status === RenewalStatus.PENDING ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : ''}
                                        ${m.renewal_status === RenewalStatus.COMPLETED ? 'bg-green-100 text-green-700 border-green-200' : ''}
                                        ${m.renewal_status === RenewalStatus.NOT_STARTED || m.renewal_status === RenewalStatus.ABANDONED ? 'bg-gray-100 text-gray-700 border-gray-200' : ''}
                                    `}>
                                        {m.renewal_status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <button 
                                        onClick={() => runDecisionLogic(m)}
                                        className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors shadow-sm"
                                    >
                                        <Scan size={14} /> Analyze
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
      </div>

      {/* RIGHT: Analysis Panel */}
      <div className="w-1/3 flex flex-col gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 overflow-hidden flex flex-col">
             <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                    <AlertOctagon size={18} /> Decision Agent
                </h2>
            </div>
            <div className="p-4 flex-1 overflow-y-auto bg-gray-50/50">
                {!selectedMaterial ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <Scan size={48} className="mb-4 opacity-20" />
                        <p>Select a material to run compliance analysis</p>
                    </div>
                ) : (
                    <ResultsPanel results={analysisResult as DecisionOutput} loading={isAnalyzing} />
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Scanner;