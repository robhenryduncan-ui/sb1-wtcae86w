import React from 'react';
import { ShoppingCart, Calendar, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';
import { Order } from '../types';
import { formatCurrency } from '../utils/currency';
import { formatDate, isOverdue } from '../utils/dateUtils';

interface OrderCardProps {
  order: Order;
  onPayment: (order: Order) => void;
  onEdit: (order: Order) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onPayment, onEdit }) => {
  const getStatusColor = () => {
    switch (order.status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = () => {
    switch (order.status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4" />;
      default: return <ShoppingCart className="h-4 w-4" />;
    }
  };

  const isOrderOverdue = order.dueDate && isOverdue(order.dueDate) && order.status !== 'paid';

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow ${
      isOrderOverdue ? 'ring-2 ring-red-200' : ''
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-full">
            <ShoppingCart className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Order #{order.id.slice(-8)}</h3>
            <p className="text-gray-600">{order.customerName}</p>
          </div>
        </div>
        
        <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${getStatusColor()}`}>
          {getStatusIcon()}
          <span className="capitalize">{order.status}</span>
        </div>
      </div>
      
      <div className="mt-4 space-y-2">
        <div className="flex items-center space-x-2 text-gray-600">
          <Calendar className="h-4 w-4" />
          <span className="text-sm">Ordered: {formatDate(order.orderDate)}</span>
          {order.dueDate && (
            <span className={`text-sm ${isOrderOverdue ? 'text-red-600 font-semibold' : ''}`}>
              • Due: {formatDate(order.dueDate)}
            </span>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              Total: <span className="font-semibold text-gray-900">{formatCurrency(order.totalAmount)}</span>
            </div>
            <div className="text-sm text-gray-600">
              Paid: <span className="font-semibold text-green-600">{formatCurrency(order.paidAmount)}</span>
            </div>
            {order.outstandingAmount > 0 && (
              <div className="text-sm text-gray-600">
                Outstanding: <span className="font-semibold text-red-600">{formatCurrency(order.outstandingAmount)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {order.items.length > 0 && (
        <div className="mt-4 border-t pt-3">
          <div className="space-y-1">
            {order.items.slice(0, 2).map((item) => (
              <div key={item.id} className="flex justify-between text-sm text-gray-600">
                <span>{item.quantity}x {item.name}</span>
                <span>{formatCurrency(item.totalPrice)}</span>
              </div>
            ))}
            {order.items.length > 2 && (
              <div className="text-sm text-gray-500">+{order.items.length - 2} more items</div>
            )}
          </div>
        </div>
      )}
      
      <div className="mt-4 flex justify-end space-x-2">
        {order.status !== 'paid' && (
          <button
            onClick={() => onPayment(order)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Record Payment
          </button>
        )}
        <button
          onClick={() => onEdit(order)}
          className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
        >
          Edit
        </button>
      </div>
    </div>
  );
};