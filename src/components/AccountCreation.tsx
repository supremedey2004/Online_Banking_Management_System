import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface AccountCreationProps {
  customerId: string;
}

export default function AccountCreation({ customerId }: AccountCreationProps) {
  const [accountType, setAccountType] = useState<"savings" | "fd" | "loan">("savings");
  const [amount, setAmount] = useState("");
  const [period, setPeriod] = useState("");
  const [showCalculator, setShowCalculator] = useState(false);

  const createAccount = useMutation(api.banking.createAccount);
  const calculateInterest = useQuery(
    api.banking.calculateSimpleInterest,
    showCalculator && amount && period
      ? {
          principal: parseFloat(amount) || 0,
          rate: accountType === "fd" ? 6.3 : 8.3,
          time: parseFloat(period) || 0,
        }
      : "skip"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const initialAmount = parseFloat(amount);
    const periodMonths = period ? parseFloat(period) : undefined;

    if (initialAmount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    if (accountType === "savings" && initialAmount < 1000) {
      toast.error("Minimum investment for savings account is ₹1,000");
      return;
    }

    if ((accountType === "fd" || accountType === "loan") && !periodMonths) {
      toast.error("Period is required for FD and Loan accounts");
      return;
    }

    try {
      await createAccount({
        customerId,
        accountType,
        initialAmount,
        period: periodMonths,
      });
      
      toast.success(`${accountType.toUpperCase()} account created successfully!`);
      setAmount("");
      setPeriod("");
      setShowCalculator(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create account");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="banking-card p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Open New Account</h2>
        
        {/* Account Type Selection */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div
            className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
              accountType === "savings"
                ? "border-green-500 bg-green-50"
                : "border-gray-200 hover:border-green-300"
            }`}
            onClick={() => {
              setAccountType("savings");
              setShowCalculator(false);
            }}
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">💰</span>
              </div>
              <h3 className="text-lg font-semibold text-green-800">Savings Account</h3>
              <p className="text-sm text-green-600 mt-2">
                Min Investment: ₹1,000<br/>
                Interest Rate: 6.2%<br/>
                Flexible deposits & withdrawals
              </p>
            </div>
          </div>

          <div
            className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
              accountType === "fd"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-blue-300"
            }`}
            onClick={() => {
              setAccountType("fd");
              setShowCalculator(true);
            }}
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">🏦</span>
              </div>
              <h3 className="text-lg font-semibold text-blue-800">Fixed Deposit</h3>
              <p className="text-sm text-blue-600 mt-2">
                Higher returns<br/>
                Interest Rate: 6.3%<br/>
                Fixed term investment
              </p>
            </div>
          </div>

          <div
            className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
              accountType === "loan"
                ? "border-orange-500 bg-orange-50"
                : "border-gray-200 hover:border-orange-300"
            }`}
            onClick={() => {
              setAccountType("loan");
              setShowCalculator(true);
            }}
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📋</span>
              </div>
              <h3 className="text-lg font-semibold text-orange-800">Loan Account</h3>
              <p className="text-sm text-orange-600 mt-2">
                Quick approval<br/>
                Interest Rate: 8.3%<br/>
                Flexible repayment terms
              </p>
            </div>
          </div>
        </div>

        {/* Interest Calculator */}
        {showCalculator && (accountType === "fd" || accountType === "loan") && (
          <div className="banking-card p-6 bg-gray-50 mb-6">
            <h3 className="text-lg font-semibold mb-4">
              {accountType === "fd" ? "FD" : "Loan"} Interest Calculator
            </h3>
            
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  className="banking-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  min="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Period (Months)
                </label>
                <input
                  type="number"
                  className="banking-input"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  placeholder="Enter period"
                  min="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interest Rate
                </label>
                <input
                  type="text"
                  className="banking-input bg-gray-100"
                  value={`${accountType === "fd" ? "6.3" : "8.3"}%`}
                  readOnly
                />
              </div>
            </div>

            {calculateInterest && amount && period && (
              <div className="grid md:grid-cols-2 gap-4 p-4 bg-white rounded-lg border">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Interest Amount</p>
                  <p className="text-xl font-bold text-green-600">
                    {formatCurrency(calculateInterest.interest)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    {accountType === "fd" ? "Maturity Amount" : "Total Payable"}
                  </p>
                  <p className="text-xl font-bold text-blue-600">
                    {formatCurrency(calculateInterest.maturityAmount)}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Account Creation Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {accountType === "loan" ? "Loan Amount (₹)" : "Initial Amount (₹)"}
              </label>
              <input
                type="number"
                className="banking-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={
                  accountType === "savings" 
                    ? "Minimum ₹1,000" 
                    : accountType === "fd"
                    ? "Enter FD amount"
                    : "Enter loan amount"
                }
                min="1"
                step="0.01"
                required
              />
              {accountType === "savings" && (
                <p className="text-xs text-gray-500 mt-1">
                  Minimum investment: ₹1,000
                </p>
              )}
            </div>

            {(accountType === "fd" || accountType === "loan") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {accountType === "fd" ? "FD Period (Months)" : "Loan Period (Months)"}
                </label>
                <input
                  type="number"
                  className="banking-input"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  placeholder="Enter period in months"
                  min="1"
                  required
                />
              </div>
            )}
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              className="banking-button bg-blue-600 text-white hover:bg-blue-700 px-8"
            >
              Create {accountType.toUpperCase()} Account
            </button>
          </div>
        </form>

        {/* Terms and Conditions */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-2">Terms & Conditions:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {accountType === "savings" && (
              <>
                <li>• Minimum balance of ₹1,000 must be maintained</li>
                <li>• Interest calculated daily and credited monthly</li>
                <li>• Free unlimited deposits and withdrawals</li>
                <li>• Account can be closed anytime with full withdrawal</li>
              </>
            )}
            {accountType === "fd" && (
              <>
                <li>• Fixed deposit for the specified period</li>
                <li>• Interest rate: 6.3% per annum</li>
                <li>• No withdrawals allowed before maturity</li>
                <li>• Interest calculated using simple interest formula</li>
              </>
            )}
            {accountType === "loan" && (
              <>
                <li>• Loan amount disbursed immediately</li>
                <li>• Interest rate: 8.3% per annum</li>
                <li>• Repayment due by the specified deadline</li>
                <li>• Interest calculated using simple interest formula</li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
