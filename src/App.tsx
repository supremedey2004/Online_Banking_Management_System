import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Toaster, toast } from "sonner";
import RegistrationPage from "./components/RegistrationPage";
import CustomerDashboard from "./components/CustomerDashboard";
import AdminPanel from "./components/AdminPanel";

export default function App() {
  const [currentPage, setCurrentPage] = useState<"registration" | "dashboard" | "admin">("registration");
  const [currentCustomer, setCurrentCustomer] = useState<{
    customerId: string;
    name: string;
    email: string;
  } | null>(null);

  const handleRegistrationSuccess = (customer: { customerId: string; name: string; email: string }) => {
    setCurrentCustomer(customer);
    setCurrentPage("dashboard");
  };

  const handleLoginSuccess = (customer: { customerId: string; name: string; email: string }) => {
    setCurrentCustomer(customer);
    setCurrentPage("dashboard");
  };

  const handleLogout = () => {
    setCurrentCustomer(null);
    setCurrentPage("registration");
  };

  const handleAdminAccess = () => {
    setCurrentPage("admin");
  };

  const handleBackToMain = () => {
    setCurrentPage("registration");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-lg border-b-4 border-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-800">🏦 UCBA Bank</h1>
            </div>
            <div className="flex items-center space-x-4">
              {currentPage !== "registration" && (
                <button
                  onClick={handleBackToMain}
                  className="px-4 py-2 text-blue-600 hover:text-blue-800 font-medium"
                >
                  Home
                </button>
              )}
              {currentPage === "registration" && (
                <button
                  onClick={handleAdminAccess}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                >
                  Admin Panel
                </button>
              )}
              {currentCustomer && (
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {currentPage === "registration" && (
          <RegistrationPage
            onRegistrationSuccess={handleRegistrationSuccess}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
        {currentPage === "dashboard" && currentCustomer && (
          <CustomerDashboard customer={currentCustomer} />
        )}
        {currentPage === "admin" && (
          <AdminPanel onBack={handleBackToMain} />
        )}
      </main>

      <Toaster position="top-right" />
    </div>
  );
}
