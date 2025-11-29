import React from 'react';

interface Props {
  path: 'BRANCH_A_PENDING_RENEWAL' | 'BRANCH_B_NO_RENEWAL' | 'SAFE_NO_ACTION';
}

const DecisionBadge: React.FC<Props> = ({ path }) => {
  if (path === 'BRANCH_A_PENDING_RENEWAL') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
        🟢 Branch A: Lenient
      </span>
    );
  }
  if (path === 'BRANCH_B_NO_RENEWAL') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
        🔴 Branch B: Strict
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
      Safe
    </span>
  );
};

export default DecisionBadge;