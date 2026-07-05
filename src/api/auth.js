import client from "./client";

export function registerUser({ name, email, password, phone }) {
  return client
    .post("/api/auth/register", { name, email, password, phone })
    .then((res) => res.data.data);
}

export function loginUser({ email, password }) {
  return client
    .post("/api/auth/login", { email, password })
    .then((res) => res.data.data);
}
