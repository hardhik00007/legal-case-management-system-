import api from "./api";

export async function fetchCases() {
  const { data } = await api.get("/api/cases");
  return data.cases;
}

export async function fetchCase(caseId) {
  const { data } = await api.get(`/api/cases/${caseId}`);
  return data.case;
}

export async function createCase(payload) {
  const { data } = await api.post("/api/cases", payload);
  return data.case;
}

export async function fetchTimeline(caseId) {
  const { data } = await api.get(`/api/cases/${caseId}/timeline`);
  return data.timeline;
}

export async function fetchClients() {
  const { data } = await api.get("/api/clients");
  return data.clients;
}

export async function createClient(payload) {
  const { data } = await api.post("/api/clients", payload);
  return data.client;
}

export async function fetchHearings(caseId) {
  const { data } = await api.get("/api/hearings", {
    params: { caseId },
  });
  return data.hearings;
}

export async function createHearing(payload) {
  const { data } = await api.post("/api/hearings", payload);
  return data.hearing;
}

export async function deleteCase(caseId) {
  const { data } = await api.delete(`/api/cases/${caseId}`);
  return data;
}
