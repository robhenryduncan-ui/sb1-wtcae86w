import React from 'react';
import { User, Phone, Mail, MapPin, DollarSign } from 'lucide-react';
import { Customer } from '../types';
import { formatCurrency } from '../utils/currency';

interface CustomerCardProps {
  customer: Customer;
  onEdit: (customer: Customer) => void;
  onViewOrders: (customerId: string) => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onEdit, onViewOrders }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-full">
            <User className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
            <div className="flex items-center space-x-1 text-gray-500">
              <Phone className="h-4 w-4" />
              <span className="text-sm">{customer.phone}</span>
            </div>
          </div>
        </div>
        
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          customer.totalOwed > 0 
            ? 'bg-red-100 text-red-800'
            : 'bg-green-100 text-green-800'
        }`}>
          {customer.totalOwed > 0 ? 'Has Balance' : 'Paid Up'}
        </div>
      </div>
      
      <div className="mt-4 space-y-2">
        {customer.email && (
          <div className="flex items-center space-x-2 text-gray-600">
            <Mail className="h-4 w-4" />
            <span className="text-sm">{customer.email}</span>
          </div>
        )}
        
        {customer.address && (
          <div className="flex items-center space-x-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">{customer.address}</span>
          </div>
        )}
      </div>
      
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <span>{customer.totalOrders} orders</span>
          <div className="flex items-center space-x-1">
            <DollarSign className="h-4 w-4" />
            <span className={customer.totalOwed > 0 ? 'text-red-600 font-semibold' : 'text-gray-600'}>
              {formatCurrency(customer.totalOwed)} owed
            </span>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => onViewOrders(customer.id)}
            className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            View Orders
          </button>
          <button
            onClick={() => onEdit(customer)}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 rounded transition-colors"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
};