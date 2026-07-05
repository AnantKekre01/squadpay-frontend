import client from "./client";

export function logExpense({ groupId, description, totalAmount, splitType, customSplits }) {
  return client
    .post("/api/expenses/log", { groupId, description, totalAmount, splitType, customSplits })
    .then((res) => res.data.data);
}

export function acceptSplit(splitId) {
  return client
    .post(`/api/expenses/accept/${splitId}`)
    .then((res) => res.data.data);
}

export function getPendingSplits() {
  return client
    .get("/api/expenses/splits/pending")
    .then((res) => res.data.data);
}

export function getSplitsOwedToMe() {
  return client
    .get("/api/expenses/splits/owed-to-me")
    .then((res) => res.data.data);
}

export function getGroupExpenses(groupId) {
  return client
    .get(`/api/expenses/group/${groupId}`)
    .then((res) => res.data.data);
}

export function getWalletBalance() {
  return client.get("/api/expenses/wallet").then((res) => res.data.data);
}

export function getWalletTransactions() {
  return client
    .get("/api/expenses/wallet/transactions")
    .then((res) => res.data.data);
}
