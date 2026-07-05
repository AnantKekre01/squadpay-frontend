import client from "./client";

export function createWalletLoadOrder(amount) {
  return client
    .post("/api/wallet/load", { amount })
    .then((res) => res.data.data);
}
