import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  customers: defineTable({
    customerId: v.string(),
    name: v.string(),
    address: v.string(),
    phone: v.string(),
    email: v.string(),
    aadharPan: v.string(),
    password: v.string(),
    registrationDate: v.number(),
  }).index("by_email", ["email"])
    .index("by_customer_id", ["customerId"]),

  accounts: defineTable({
    customerId: v.string(),
    accountNumber: v.string(),
    accountType: v.string(), // "savings", "fd", "loan"
    balance: v.number(),
    interestRate: v.number(),
    creationDate: v.number(),
    maturityDate: v.optional(v.number()), // for FD accounts
    loanDeadline: v.optional(v.number()), // for loan accounts
    period: v.optional(v.number()), // in months
    status: v.string(), // "active", "closed"
    initialAmount: v.number(),
  }).index("by_customer_id", ["customerId"])
    .index("by_account_number", ["accountNumber"])
    .index("by_status", ["status"]),

  transactions: defineTable({
    accountNumber: v.string(),
    customerId: v.string(),
    type: v.string(), // "deposit", "withdrawal", "account_opening", "account_closing"
    amount: v.number(),
    balanceAfter: v.number(),
    timestamp: v.number(),
    description: v.string(),
  }).index("by_account_number", ["accountNumber"])
    .index("by_customer_id", ["customerId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
