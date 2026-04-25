import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface AdminPanelProps {
  onBack: () => void;
}

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const allAccounts = useQuery(api.banking.getAllAccounts, isAuthenticated ? {} : "skip");
  const clearAllData = useMutation(api.banking.clearAllData);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "UCBA007") {
      setIsAuthenticated(true);
      toast.success("Admin access granted");
    } else {
      toast.error("Invalid password");
    }
    setPassword("");
  };

  const handleReset = async () => {
    try {
      await clearAllData({});
      toast.success("All data cleared successfully");
      setShowConfirmDialog(false);
    } catch (error) {
      toast.error("Failed to clear data");
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="banking-card p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🔐</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Admin Access</h2>
            <p className="text-gray-600 mt-2">Enter admin password to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Admin Password
              </label>
              <input
                type="password"
                className="banking-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full banking-button bg-red-600 text-white hover:bg-red-700"
            >
              Access Admin Panel
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-800 font-medium"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="banking-card p-6 bg-gradient-to-r from-red-600 to-red-700 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
            <p className="text-red-100 mt-1">UCBA Bank Management System</p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => setShowConfirmDialog(true)}
              className="px-4 py-2 bg-red-800 text-white rounded-lg hover:bg-red-900 font-medium"
            >
              Reset All Data
            </button>
            <button
              onClick={onBack}
              className="px-4 py-2 bg-white text-red-600 rounded-lg hover:bg-gray-100 font-medium"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="banking-card p-6 text-center">
          <div className="text-3xl mb-2">👥</div>
          <p className="text-2xl font-bold text-blue-600">
            {allAccounts ? new Set(allAccounts.map(acc => acc.customerId)).size : 0}
          </p>
          <p className="text-gray-600">Total Customers</p>
        </div>

        <div className="banking-card p-6 text-center">
          <div className="text-3xl mb-2">🏦</div>
          <p className="text-2xl font-bold text-green-600">
            {allAccounts?.filter(acc => acc.status === "active").length || 0}
          </p>
          <p className="text-gray-600">Active Accounts</p>
        </div>

        <div className="banking-card p-6 text-center">
          <div className="text-3xl mb-2">🔒</div>
          <p className="text-2xl font-bold text-red-600">
            {allAccounts?.filter(acc => acc.status === "closed").length || 0}
          </p>
          <p className="text-gray-600">Closed Accounts</p>
        </div>

        <div className="banking-card p-6 text-center">
          <div className="text-3xl mb-2">💰</div>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(
              allAccounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0
            )}
          </p>
          <p className="text-gray-600">Total Balance</p>
        </div>
      </div>

      {/* Accounts Table */}
      <div className="banking-card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">All Accounts Overview</h2>
        
        {allAccounts && allAccounts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Account Number</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Customer Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Account Type</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Balance</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Creation Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Maturity/Deadline</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {allAccounts.map((account) => (
                  <tr key={account._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-mono text-gray-900">
                      {account.accountNumber}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {account.customerName}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        account.accountType === "savings" 
                          ? "bg-green-100 text-green-800"
                          : account.accountType === "fd"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-orange-100 text-orange-800"
                      }`}>
                        {account.accountType.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {formatCurrency(account.balance)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(account.creationDate)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {account.maturityDate ? (
                        <span className="text-blue-600 font-medium">
                          {formatDate(account.maturityDate)}
                        </span>
                      ) : account.loanDeadline ? (
                        <span className="text-orange-600 font-medium">
                          {formatDate(account.loanDeadline)}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={account.status === "active" ? "status-active" : "status-closed"}>
                        {account.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Accounts Found
            </h3>
            <p className="text-gray-500">
              No customer accounts have been created yet.
            </p>
          </div>
        )}
      </div>

      {/* Confirm Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="banking-card p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">⚠️</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Confirm Data Reset
              </h3>
              <p className="text-gray-600 mb-6">
                This action will permanently delete all customer data, accounts, and transactions. 
                This cannot be undone.
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="flex-1 banking-button bg-gray-600 text-white hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 banking-button bg-red-600 text-white hover:bg-red-700"
                >
                  Reset All Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
