const API_URL = "http://localhost:5000/api";

export const register = async (user) => {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
  return res.json();
};

export const login = async (user) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
  return res.json();
};

export const fetchEvents = async () => {
  const res = await fetch(`${API_URL}/events`);
  return res.json();
};

export const createEvent = async (event, token) => {
  const res = await fetch(`${API_URL}/events`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(event),
  });
  return res.json();
};
