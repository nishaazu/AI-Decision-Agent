import React, { useState } from 'react';
import { HashRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, ScanLine, Settings, FileCheck } from 'lucide-react';
import Scanner from './pages/Scanner';
import StatsCard from './components/StatsCard';

// Simple Dashboard Home Component
const Dashboard: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Halal Compliance Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard 
          title="Overall Compliance" 
          value="92%" 
          icon={FileCheck} 
          color="green" 
          trend="+2.4% from last month"
        />
        <StatsCard 
          title="Pending Renewals" 
          value="12" 
          icon={RotateCw} 
          color="yellow" 
          trend="4 critical expiring < 7 days"
        />
        <StatsCard 
          title="Non-Compliant Items" 
          value="3" 
          icon={AlertOctagon} 
          color="red" 
          trend="Action required immediately"
        />
        <StatsCard 
          title="Active Materials" 
          value="148" 
          icon={ScanLine} 
          color="blue" 
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Ready to audit?</h2>
        <p className="text-gray-500 mb-6">Use the Scanner Agent to analyze material expiry status against Branch A/B logic.</p>
        <NavLink 
          to="/scanner" 
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Open Material Scanner
        </NavLink>
      </div>
    </div>
  );
};

// Icons needed for Dashboard (re-defined here to avoid circular dependencies if split)
import { RotateCw, AlertOctagon } from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Scanner Agent', path: '/scanner', icon: ScanLine },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold mr-3">
            H
          </div>
          <span className="text-xl font-bold text-gray-800">HalalGuard</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon size={20} className={`mr-3 ${isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'}`} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-500">
              AG
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">Audit Agent</p>
              <p className="text-xs text-gray-500">System Online</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <h1 className="text-lg font-medium text-gray-900">
             {navItems.find(i => i.path === location.pathname)?.name || 'HalalGuard'}
          </h1>
          <div className="flex items-center space-x-4">
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100 flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
              Live Database Connection
            </span>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/settings" element={<div className="p-6">Settings Placeholder</div>} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;