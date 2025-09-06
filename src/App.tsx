import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { CustomerCard } from './components/CustomerCard';
import { OrderCard } from './components/OrderCard';
import { CustomerModal } from './components/CustomerModal';
import { OrderModal } from './components/OrderModal';
import { PaymentModal } from './components/PaymentModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Customer, Order, Payment } from './types';
import { Plus, Search } from 'lucide-react';
import { isOverdue } from './utils/dateUtils';

function App() {
  const [customers, setCustomers] = useLocalStorage<Customer[]>('customers', []);
  const [orders, setOrders] = useLocalStorage<Order[]>('orders', []);
  const [payments, setPayments] = useLocalStorage<Payment[]>('payments', []);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>();
  const [editingOrder, setEditingOrder] = useState<Order | undefined>();
  const [paymentOrder, setPaymentOrder] = useState<Order | undefined>();
  const [selectedCustomerOrders, setSelectedCustomerOrders] = useState<string | null>(null);

  // Update customer totals when orders or payments change
  useEffect(() => {
    const updatedCustomers = customers.map(customer => {
      const customerOrders = orders.filter(order => order.customerId === customer.id);
      const totalOrders = customerOrders.length;
      const totalOwed = customerOrders.reduce((sum, order) => sum + order.outstandingAmount, 0);
      
      return {
        ...customer,
        totalOrders,
        totalOwed,
      };
    });
    
    setCustomers(updatedCustomers);
  }, [orders, payments]);

  // Update order status and amounts
  useEffect(() => {
    const updatedOrders = orders.map(order => {
      const orderPayments = payments.filter(payment => payment.orderId === order.id);
      const paidAmount = orderPayments.reduce((sum, payment) => sum + payment.amount, 0);
      const outstandingAmount = Math.max(0, order.totalAmount - paidAmount);
      
      let status: Order['status'] = 'pending';
      if (paidAmount >= order.totalAmount) {
        status = 'paid';
      } else if (paidAmount > 0) {
        status = 'partial';
      } else if (order.dueDate && isOverdue(order.dueDate)) {
        status = 'overdue';
      }
      
      return {
        ...order,
        paidAmount,
        outstandingAmount,
        status,
      };
    });
    
    setOrders(updatedOrders);
  }, [payments]);

  const handleSaveCustomer = (customerData: Omit<Customer, 'id' | 'createdAt' | 'totalOrders' | 'totalOwed'>) => {
    if (editingCustomer) {
      setCustomers(customers.map(customer => 
        customer.id === editingCustomer.id 
          ? { ...customer, ...customerData }
          : customer
      ));
    } else {
      const newCustomer: Customer = {
        id: `customer-${Date.now()}`,
        ...customerData,
        createdAt: new Date(),
        totalOrders: 0,
        totalOwed: 0,
      };
      setCustomers([...customers, newCustomer]);
    }
    setEditingCustomer(undefined);
  };

  const handleSaveOrder = (orderData: Omit<Order, 'id' | 'paidAmount' | 'outstandingAmount' | 'status'>) => {
    if (editingOrder) {
      setOrders(orders.map(order => 
        order.id === editingOrder.id 
          ? { 
              ...order, 
              ...orderData,
              paidAmount: editingOrder.paidAmount,
              outstandingAmount: orderData.totalAmount - editingOrder.paidAmount,
              status: editingOrder.paidAmount >= orderData.totalAmount ? 'paid' as const : 
                     editingOrder.paidAmount > 0 ? 'partial' as const : 'pending' as const
            }
          : order
      ));
    } else {
      const newOrder: Order = {
        id: `order-${Date.now()}`,
        ...orderData,
        paidAmount: 0,
        outstandingAmount: orderData.totalAmount,
        status: 'pending' as const,
      };
      setOrders([...orders, newOrder]);
    }
    setEditingOrder(undefined);
  };

  const handleSavePayment = (orderId: string, amount: number, notes?: string) => {
    const newPayment: Payment = {
      id: `payment-${Date.now()}`,
      orderId,
      customerId: orders.find(o => o.id === orderId)?.customerId || '',
      amount,
      paymentDate: new Date(),
      notes,
    };
    setPayments([...payments, newPayment]);
    setPaymentOrder(undefined);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrders = selectedCustomerOrders
    ? orders.filter(order => order.customerId === selectedCustomerOrders)
    : orders.filter(order =>
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.includes(searchTerm) ||
        order.items.some(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );

  const filteredPayments = payments.filter(payment => {
    const order = orders.find(o => o.id === payment.orderId);
    return order?.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           payment.id.includes(searchTerm) ||
           payment.notes?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const stats = {
    totalCustomers: customers.length,
    activeOrders: orders.filter(order => order.status !== 'paid').length,
    totalOwed: orders.reduce((sum, order) => sum + order.outstandingAmount, 0),
    paymentsToday: payments.filter(payment => 
      new Date(payment.paymentDate).toDateString() === new Date().toDateString()
    ).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        stats={stats} 
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard 
            customers={customers}
            orders={orders}
            payments={payments}
          />
        )}
        
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <h2 className="text-2xl font-bold text-gray-900">Customers</h2>
                {selectedCustomerOrders && (
                  <button
                    onClick={() => setSelectedCustomerOrders(null)}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 rounded transition-colors"
                  >
                    ← Back to All Customers
                  </button>
                )}
              </div>
              <button
                onClick={() => setIsCustomerModalOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Customer</span>
              </button>
            </div>
            
            <div className="relative">
              <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredCustomers.map((customer) => (
                <CustomerCard
                  key={customer.id}
                  customer={customer}
                  onEdit={(customer) => {
                    setEditingCustomer(customer);
                    setIsCustomerModalOpen(true);
                  }}
                  onViewOrders={(customerId) => {
                    setSelectedCustomerOrders(customerId);
                    setActiveTab('orders');
                  }}
                />
              ))}
            </div>
            
            {filteredCustomers.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No customers found. Add your first customer to get started.</p>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
                {selectedCustomerOrders && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setSelectedCustomerOrders(null);
                        setSearchTerm('');
                      }}
                      className="px-3 py-1 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 rounded transition-colors"
                    >
                      ← All Orders
                    </button>
                    <span className="text-sm text-gray-600">
                      Showing orders for {customers.find(c => c.id === selectedCustomerOrders)?.name}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setIsOrderModalOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>New Order</span>
              </button>
            </div>
            
            {!selectedCustomerOrders && (
              <div className="relative">
                <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onPayment={(order) => {
                    setPaymentOrder(order);
                    setIsPaymentModalOpen(true);
                  }}
                  onEdit={(order) => {
                    setEditingOrder(order);
                    setIsOrderModalOpen(true);
                  }}
                />
              ))}
            </div>
            
            {filteredOrders.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No orders found. Create your first order to get started.</p>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Payment History</h2>
            
            <div className="relative">
              <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Payment ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                          No payments found
                        </td>
                      </tr>
                    ) : (
                      filteredPayments
                        .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
                        .map((payment) => {
                          const order = orders.find(o => o.id === payment.orderId);
                          return (
                            <tr key={payment.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                #{payment.id.slice(-8)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                #{order?.id.slice(-8)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {order?.customerName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                                ${payment.amount.toFixed(2)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(payment.paymentDate).toLocaleString()}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                                {payment.notes || '-'}
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => {
          setIsCustomerModalOpen(false);
          setEditingCustomer(undefined);
        }}
        onSave={handleSaveCustomer}
        customer={editingCustomer}
      />
      
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => {
          setIsOrderModalOpen(false);
          setEditingOrder(undefined);
        }}
        onSave={handleSaveOrder}
        customers={customers}
        order={editingOrder}
      />
      
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setPaymentOrder(undefined);
        }}
        onSave={handleSavePayment}
        order={paymentOrder}
      />
    </div>
  );
}

export default App;