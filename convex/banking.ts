import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Generate customer ID
function generateCustomerId(): string {
  return "UCBA" + Math.floor(100000 + Math.random() * 900000).toString();
}

// Generate account number
function generateAccountNumber(): string {
  return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}

// Register new customer
export const registerCustomer = mutation({
  args: {
    name: v.string(),
    address: v.string(),
    phone: v.string(),
    email: v.string(),
    aadharPan: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if email already exists
    const existingCustomer = await ctx.db
      .query("customers")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingCustomer) {
      throw new Error("Email already registered");
    }

    const customerId = generateCustomerId();
    
    await ctx.db.insert("customers", {
      customerId,
      name: args.name,
      address: args.address,
      phone: args.phone,
      email: args.email,
      aadharPan: args.aadharPan,
      password: args.password,
      registrationDate: Date.now(),
    });

    return { customerId, name: args.name, email: args.email };
  },
});

// Login customer
export const loginCustomer = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const customer = await ctx.db
      .query("customers")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (!customer || customer.password !== args.password) {
      throw new Error("Invalid email or password");
    }

    return {
      customerId: customer.customerId,
      name: customer.name,
      email: customer.email,
    };
  },
});

// Get customer by ID
export const getCustomer = query({
  args: { customerId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("customers")
      .withIndex("by_customer_id", (q) => q.eq("customerId", args.customerId))
      .first();
  },
});

// Create account
export const createAccount = mutation({
  args: {
    customerId: v.string(),
    accountType: v.string(),
    initialAmount: v.number(),
    period: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const accountNumber = generateAccountNumber();
    let interestRate = 0;
    let maturityDate = undefined;
    let loanDeadline = undefined;

    // Set interest rates and calculate dates
    if (args.accountType === "savings") {
      interestRate = 6.2;
      if (args.initialAmount < 1000) {
        throw new Error("Minimum investment for savings account is ₹1000");
      }
    } else if (args.accountType === "fd") {
      interestRate = 6.3;
      if (args.period) {
        maturityDate = Date.now() + (args.period * 30 * 24 * 60 * 60 * 1000); // months to milliseconds
      }
    } else if (args.accountType === "loan") {
      interestRate = 8.3;
      if (args.period) {
        loanDeadline = Date.now() + (args.period * 30 * 24 * 60 * 60 * 1000); // months to milliseconds
      }
    }

    const accountId = await ctx.db.insert("accounts", {
      customerId: args.customerId,
      accountNumber,
      accountType: args.accountType,
      balance: args.initialAmount,
      interestRate,
      creationDate: Date.now(),
      maturityDate,
      loanDeadline,
      period: args.period,
      status: "active",
      initialAmount: args.initialAmount,
    });

    // Create initial transaction
    await ctx.db.insert("transactions", {
      accountNumber,
      customerId: args.customerId,
      type: "account_opening",
      amount: args.initialAmount,
      balanceAfter: args.initialAmount,
      timestamp: Date.now(),
      description: `${args.accountType.toUpperCase()} account opened with ₹${args.initialAmount}`,
    });

    return { accountNumber, accountId };
  },
});

// Get customer accounts
export const getCustomerAccounts = query({
  args: { customerId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("accounts")
      .withIndex("by_customer_id", (q) => q.eq("customerId", args.customerId))
      .collect();
  },
});

// Deposit money
export const depositMoney = mutation({
  args: {
    accountNumber: v.string(),
    amount: v.number(),
    customerId: v.string(),
  },
  handler: async (ctx, args) => {
    const account = await ctx.db
      .query("accounts")
      .withIndex("by_account_number", (q) => q.eq("accountNumber", args.accountNumber))
      .first();

    if (!account) {
      throw new Error("Account not found");
    }

    if (account.status === "closed") {
      throw new Error("Cannot deposit to closed account");
    }

    if (account.accountType === "loan") {
      throw new Error("Cannot deposit to loan account after opening");
    }

    const newBalance = account.balance + args.amount;

    await ctx.db.patch(account._id, { balance: newBalance });

    await ctx.db.insert("transactions", {
      accountNumber: args.accountNumber,
      customerId: args.customerId,
      type: "deposit",
      amount: args.amount,
      balanceAfter: newBalance,
      timestamp: Date.now(),
      description: `Deposited ₹${args.amount}`,
    });

    return newBalance;
  },
});

// Withdraw money
export const withdrawMoney = mutation({
  args: {
    accountNumber: v.string(),
    amount: v.number(),
    customerId: v.string(),
    closeAccount: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const account = await ctx.db
      .query("accounts")
      .withIndex("by_account_number", (q) => q.eq("accountNumber", args.accountNumber))
      .first();

    if (!account) {
      throw new Error("Account not found");
    }

    if (account.status === "closed") {
      throw new Error("Cannot withdraw from closed account");
    }

    if (account.accountType !== "savings") {
      throw new Error("Withdrawal only allowed from savings account");
    }

    let newBalance = account.balance - args.amount;
    let status = account.status;
    let description = `Withdrew ₹${args.amount}`;

    if (args.closeAccount) {
      newBalance = 0;
      status = "closed";
      description = `Account closed - withdrew all ₹${account.balance}`;
      args.amount = account.balance;
    } else if (newBalance < 1000) {
      throw new Error("Minimum balance of ₹1000 must be maintained");
    }

    await ctx.db.patch(account._id, { balance: newBalance, status });

    await ctx.db.insert("transactions", {
      accountNumber: args.accountNumber,
      customerId: args.customerId,
      type: args.closeAccount ? "account_closing" : "withdrawal",
      amount: args.amount,
      balanceAfter: newBalance,
      timestamp: Date.now(),
      description,
    });

    return newBalance;
  },
});

// Get transaction history
export const getTransactionHistory = query({
  args: { accountNumber: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("transactions")
      .withIndex("by_account_number", (q) => q.eq("accountNumber", args.accountNumber))
      .order("desc")
      .collect();
  },
});

// Admin functions
export const getAllAccounts = query({
  args: {},
  handler: async (ctx) => {
    const accounts = await ctx.db.query("accounts").collect();
    const customers = await ctx.db.query("customers").collect();
    
    const customerMap = new Map();
    customers.forEach(customer => {
      customerMap.set(customer.customerId, customer.name);
    });

    return accounts.map(account => ({
      ...account,
      customerName: customerMap.get(account.customerId) || "Unknown",
    }));
  },
});

export const clearAllData = mutation({
  args: {},
  handler: async (ctx) => {
    // Get all documents
    const customers = await ctx.db.query("customers").collect();
    const accounts = await ctx.db.query("accounts").collect();
    const transactions = await ctx.db.query("transactions").collect();

    // Delete all documents
    for (const customer of customers) {
      await ctx.db.delete(customer._id);
    }
    for (const account of accounts) {
      await ctx.db.delete(account._id);
    }
    for (const transaction of transactions) {
      await ctx.db.delete(transaction._id);
    }

    return "All data cleared successfully";
  },
});

// Calculate simple interest
export const calculateSimpleInterest = query({
  args: {
    principal: v.number(),
    rate: v.number(),
    time: v.number(),
  },
  handler: async (ctx, args) => {
    const interest = (args.principal * args.rate * args.time) / 100;
    const maturityAmount = args.principal + interest;
    return { interest, maturityAmount };
  },
});
