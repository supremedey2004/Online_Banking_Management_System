import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import AccountCreation from "./AccountCreation";
import TransactionHistory from "./TransactionHistory";

interface CustomerDashboardProps {
  customer: {
    customerId: string;
    name: string;
    email: string;
  };
}

export default function CustomerDashboard({ customer }: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState<"accounts" | "create" | "transactions">("accounts");
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [transactionAmount, setTransactionAmount] = useState("");
  const [transactionType, setTransactionType] = useState<"deposit" | "withdraw">("deposit");

  const accounts = useQuery(api.banking.getCustomerAccounts, { customerId: customer.customerId });
  const depositMoney = useMutation(api.banking.depositMoney);
  const withdrawMoney = useMutation(api.banking.withdrawMoney);

  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount || !transactionAmount) {
      toast.error("Please select account and enter amount");
      return;
    }

    const amount = parseFloat(transactionAmount);
    if (amount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    try {
      if (transactionType === "deposit") {
        await depositMoney({
          accountNumber: selectedAccount,
          amount,
          customerId: customer.customerId,
        });
        toast.success(`₹${amount} deposited successfully`);
      } else {
        await withdrawMoney({
          accountNumber: selectedAccount,
          amount,
          customerId: customer.customerId,
        });
        toast.success(`₹${amount} withdrawn successfully`);
      }
      setTransactionAmount("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Transaction failed");
    }
  };

  const handleCloseAccount = async () => {
    if (!selectedAccount) {
      toast.error("Please select an account");
      return;
    }

    const account = accounts?.find(acc => acc.accountNumber === selectedAccount);
    if (!account || account.accountType !== "savings") {
      toast.error("Only savings accounts can be closed");
      return;
    }

    if (confirm(`Are you sure you want to close this account and withdraw all ₹${account.balance}?`)) {
      try {
        await withdrawMoney({
          accountNumber: selectedAccount,
          amount: account.balance,
          customerId: customer.customerId,
          closeAccount: true,
        });
        toast.success("Account closed successfully");
        setSelectedAccount("");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to close account");
      }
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

  const getAccountTypeClass = (type: string) => {
    switch (type) {
      case "savings": return "savings-account";
      case "fd": return "fd-account";
      case "loan": return "loan-account";
      default: return "";
    }
  };

  const savingsAccounts = accounts?.filter(acc => acc.accountType === "savings" && acc.status === "active") || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="banking-card p-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Welcome, {customer.name}!</h1>
            <p className="text-blue-100 mt-1">Customer ID: {customer.customerId}</p>
          </div>
          <div className="text-right">
            <p className="text-blue-100">Total Accounts</p>
            <p className="text-3xl font-bold">{accounts?.length || 0}</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab("accounts")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
            activeTab === "accounts"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          My Accounts
        </button>
        <button
          onClick={() => setActiveTab("create")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
            activeTab === "create"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          Open New Account
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
            activeTab === "transactions"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          Transaction History
        </button>
      </div>

      {/* Content */}
      {activeTab === "accounts" && (
        <div className="space-y-6">
          {/* Account Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {accounts?.map((account) => (
              <div
                key={account._id}
                className={`account-card ${getAccountTypeClass(account.accountType)}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold capitalize">
                      {account.accountType} Account
                    </h3>
                    <p className="text-sm text-gray-600">
                      A/C: {account.accountNumber}
                    </p>
                  </div>
                  <span className={account.status === "active" ? "status-active" : "status-closed"}>
                    {account.status}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Balance:</span>
                    <span className="font-semibold text-lg">
                      {formatCurrency(account.balance)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Interest Rate:</span>
                    <span className="font-medium">{account.interestRate}%</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Opened:</span>
                    <span className="font-medium">
                      {formatDate(account.creationDate)}
                    </span>
                  </div>

                  {account.maturityDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Maturity:</span>
                      <span className="font-medium text-blue-600">
                        {formatDate(account.maturityDate)}
                      </span>
                    </div>
                  )}

                  {account.loanDeadline && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Deadline:</span>
                      <span className="font-medium text-orange-600">
                        {formatDate(account.loanDeadline)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Transaction Panel */}
          {savingsAccounts.length > 0 && (
            <div className="banking-card p-6">
              <h3 className="text-xl font-semibold mb-6">Account Transactions</h3>
              
              <form onSubmit={handleTransaction} className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Account
                    </label>
                    <select
                      className="banking-input"
                      value={selectedAccount}
                      onChange={(e) => setSelectedAccount(e.target.value)}
                      required
                    >
                      <option value="">Choose account</option>
                      {savingsAccounts.map((account) => (
                        <option key={account._id} value={account.accountNumber}>
                          {account.accountType.toUpperCase()} - {account.accountNumber}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Transaction Type
                    </label>
                    <select
                      className="banking-input"
                      value={transactionType}
                      onChange={(e) => setTransactionType(e.target.value as "deposit" | "withdraw")}
                    >
                      <option value="deposit">Deposit</option>
                      <option value="withdraw">Withdraw</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      className="banking-input"
                      value={transactionAmount}
                      onChange={(e) => setTransactionAmount(e.target.value)}
                      placeholder="Enter amount"
                      min="1"
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="banking-button bg-blue-600 text-white hover:bg-blue-700"
                  >
                    {transactionType === "deposit" ? "Deposit Money" : "Withdraw Money"}
                  </button>

                  {transactionType === "withdraw" && selectedAccount && (
                    <button
                      type="button"
                      onClick={handleCloseAccount}
                      className="banking-button bg-red-600 text-white hover:bg-red-700"
                    >
                      Withdraw All & Close Account
                    </button>
                  )}
                </div>
              </form>

              {transactionType === "withdraw" && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> Minimum balance of ₹1,000 must be maintained in savings account.
                    Use "Withdraw All & Close Account" to close the account completely.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "create" && (
        <AccountCreation customerId={customer.customerId} />
      )}

      {activeTab === "transactions" && (
        <TransactionHistory accounts={accounts || []} />
      )}
    </div>
  );
}
