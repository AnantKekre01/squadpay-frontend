import client from "./client";

export function addMemberFact({ groupId, aboutUserId, fact }) {
  return client
    .post("/api/ai/facts", { groupId, aboutUserId, fact })
    .then((res) => res.data.data);
}

export function getGroupFacts(groupId) {
  return client.get(`/api/ai/facts/${groupId}`).then((res) => res.data.data);
}

export function getNudge(splitId) {
  return client.get(`/api/ai/nudge/${splitId}`).then((res) => res.data.data);
}

export function getGroupInsights(groupId) {
  return client
    .get(`/api/ai/insights/${groupId}`)
    .then((res) => res.data.data);
}

export function getMonthlySummary(userId) {
  return client
    .get(`/api/ai/summary/${userId}`)
    .then((res) => res.data.data);
}
