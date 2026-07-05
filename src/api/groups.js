import client from "./client";

export function getMyGroups() {
  return client.get("/api/groups/my").then((res) => res.data.data);
}

export function createGroup(name) {
  return client
    .post("/api/groups/create", { name })
    .then((res) => res.data.data);
}

export function joinGroup(inviteCode) {
  return client
    .post(`/api/groups/join/${inviteCode}`)
    .then((res) => res.data.data);
}

export function getGroup(groupId) {
  return client.get(`/api/groups/${groupId}`).then((res) => res.data.data);
}
