import React from 'react';
import { TrendingUp, Users, ShoppingCart, DollarSign, AlertTriangle } from 'lucide-react';
import { Customer, Order, Payment } from '../types';
import { formatCurrency } from '../utils/currency';
import { formatDate } from '../utils/dateUtils';

interface DashboardProps {
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
}

export const Dashboard: React.FC<DashboardProps> = ({ customers, orders, payments }) => {
  const stats = {
    totalCustomers: customers.length,
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + order.paidAmount, 0),
    totalOutstanding: orders.reduce((sum, order) => sum + order.outstandingAmount, 0),
    overdueOrders: orders.filter(order => 
      order.dueDate && new Date() > order.dueDate && order.status !== 'paid'
    ).length,
    paymentsThisMonth: payments.filter(payment => 
      new Date(payment.paymentDate).getMonth() === new Date().getMonth()
    ).length,
  };

  const recentOrders = orders
    .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
    .slice(0, 5);

  const recentPayments = payments
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
    .slice(0, 5);

  const overdueOrders = orders.filter(order => 
    order.dueDate && new Date() > order.dueDate && order.status !== 'paid'
  );

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalCustomers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-full">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-full">
              <TrendingUp className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Outstanding</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalOutstanding)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-full">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Overdue Orders</p>
              <p className="text-2xl font-bold text-gray-900">{stats.overdueOrders}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
            <ShoppingCart className="h-5 w-5 text-gray-500" />
          </div>
          <div className="space-y-3">
            {recentOrders.length === 0 ? (
              <p className="text-gray-500">No orders yet</p>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">#{order.id.slice(-8)}</p>
                    <p className="text-sm text-gray-600">{order.customerName}</p>
                    <p className="text-xs text-gray-500">{formatDate(order.orderDate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(order.totalAmount)}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      order.status === 'paid' ? 'bg-green-100 text-green-800' :
                      order.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'overdue' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Payments</h3>
            <DollarSign className="h-5 w-5 text-gray-500" />
          </div>
          <div className="space-y-3">
            {recentPayments.length === 0 ? (
              <p className="text-gray-500">No payments yet</p>
            ) : (
              recentPayments.map((payment) => {
                const order = orders.find(o => o.id === payment.orderId);
                return (
                  <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">#{payment.orderId.slice(-8)}</p>
                      <p className="text-sm text-gray-600">{order?.customerName}</p>
                      <p className="text-xs text-gray-500">{formatDate(payment.paymentDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600">{formatCurrency(payment.amount)}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Overdue Orders Alert */}
      {overdueOrders.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600 mr-2" />
            <h3 className="text-lg font-semibold text-red-900">Overdue Orders ({overdueOrders.length})</h3>
          </div>
          <div className="space-y-2">
            {overdueOrders.slice(0, 3).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">#{order.id.slice(-8)} - {order.customerName}</p>
                  <p className="text-sm text-gray-600">Due: {formatDate(order.dueDate!)}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-red-600">{formatCurrency(order.outstandingAmount)}</p>
                </div>
              </div>
            ))}
            {overdueOrders.length > 3 && (
              <p className="text-sm text-red-600">+{overdueOrders.length - 3} more overdue orders</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};