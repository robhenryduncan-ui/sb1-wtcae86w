import React from 'react';
import { CreditCard, Users, ShoppingCart, TrendingUp } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  stats: {
    totalCustomers: number;
    activeOrders: number;
    totalOwed: number;
    paymentsToday: number;
  };
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange, stats }) => {
  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: TrendingUp },
    { id: 'customers', name: 'Customers', icon: Users },
    { id: 'orders', name: 'Orders', icon: ShoppingCart },
    { id: 'payments', name: 'Payments', icon: CreditCard },
  ];

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <CreditCard className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-2xl font-bold text-gray-900">Payment Monitor</h1>
          </div>
          
          <div className="flex items-center space-x-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.totalCustomers}</div>
              <div className="text-sm text-gray-500">Customers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.activeOrders}</div>
              <div className="text-sm text-gray-500">Active Orders</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">${stats.totalOwed.toFixed(2)}</div>
              <div className="text-sm text-gray-500">Total Owed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.paymentsToday}</div>
              <div className="text-sm text-gray-500">Payments Today</div>
            </div>
          </div>
        </div>
        
        <nav className="flex space-x-8 -mb-px">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};