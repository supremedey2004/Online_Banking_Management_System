import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface Account {
  _id: string;
  accountNumber: string;
  accountType: string;
  balance: number;
  status: string;
}

interface TransactionHistoryProps {
  accounts: Account[];
}

export default function TransactionHistory({ accounts }: TransactionHistoryProps) {
  const [selectedAccount, setSelectedAccount] = useState("");
  
  const transactions = useQuery(
    api.banking.getTransactionHistory,
    selectedAccount ? { accountNumber: selectedAccount } : "skip"
  );

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit": return "💰";
      case "withdrawal": return "💸";
      case "account_opening": return "🏦";
      case "account_closing": return "🔒";
      default: return "📋";
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "deposit": return "text-green-600";
      case "withdrawal": return "text-red-600";
      case "account_opening": return "text-blue-600";
      case "account_closing": return "text-gray-600";
      default: return "text-gray-600";
    }
  };

  return (
    <div className="space-y-6">
      <div className="banking-card p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Transaction History</h2>
        
        {/* Account Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Account
          </label>
          <select
            className="banking-input max-w-md"
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
          >
            <option value="">Choose an account</option>
            {accounts.map((account) => (
              <option key={account._id} value={account.accountNumber}>
                {account.accountType.toUpperCase()} - {account.accountNumber} 
                ({account.status})
              </option>
            ))}
          </select>
        </div>

        {/* Transaction List */}
        {selectedAccount && (
          <div className="space-y-4">
            {transactions && transactions.length > 0 ? (
              <div className="space-y-2">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">
                    Account: {selectedAccount}
                  </h3>
                  <span className="text-sm text-gray-500">
                    {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="bg-white rounded-lg border overflow-hidden">
                  {transactions.map((transaction) => (
                    <div
                      key={transaction._id}
                      className="transaction-row flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">
                          {getTransactionIcon(transaction.type)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {transaction.description}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatDate(transaction.timestamp)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className={`font-semibold ${getTransactionColor(transaction.type)}`}>
                          {transaction.type === "withdrawal" || transaction.type === "account_closing" ? "-" : "+"}
                          {formatCurrency(transaction.amount)}
                        </p>
                        <p className="text-sm text-gray-500">
                          Balance: {formatCurrency(transaction.balanceAfter)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : selectedAccount ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Transactions Found
                </h3>
                <p className="text-gray-500">
                  This account has no transaction history yet.
                </p>
              </div>
            ) : null}
          </div>
        )}

        {!selectedAccount && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏦</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Select an Account
            </h3>
            <p className="text-gray-500">
              Choose an account from the dropdown to view its transaction history.
            </p>
          </div>
        )}
      </div>

      {/* Transaction Summary */}
      {selectedAccount && transactions && transactions.length > 0 && (
        <div className="banking-card p-6">
          <h3 className="text-lg font-semibold mb-4">Transaction Summary</h3>
          
          <div className="grid md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 font-medium">Total Deposits</p>
              <p className="text-xl font-bold text-green-700">
                {formatCurrency(
                  transactions
                    .filter(t => t.type === "deposit" || t.type === "account_opening")
                    .reduce((sum, t) => sum + t.amount, 0)
                )}
              </p>
            </div>
            
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-red-600 font-medium">Total Withdrawals</p>
              <p className="text-xl font-bold text-red-700">
                {formatCurrency(
                  transactions
                    .filter(t => t.type === "withdrawal" || t.type === "account_closing")
                    .reduce((sum, t) => sum + t.amount, 0)
                )}
              </p>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Current Balance</p>
              <p className="text-xl font-bold text-blue-700">
                {formatCurrency(transactions[0]?.balanceAfter || 0)}
              </p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">Total Transactions</p>
              <p className="text-xl font-bold text-gray-700">
                {transactions.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
