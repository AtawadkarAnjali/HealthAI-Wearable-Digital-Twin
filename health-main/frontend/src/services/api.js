import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8001",
});

// ============================================================
// AUTHENTICATION
// ============================================================

export const registerUser = (data) =>
  API.post("/auth/register", data);

export const loginUser = (data) =>
  API.post("/auth/login", data);


// ============================================================
// DASHBOARD
// ============================================================

export const getDashboard = (email) =>
  API.get(`/dashboard/${encodeURIComponent(email)}`);


// ============================================================
// AI PREDICTION
// ============================================================

export const getPrediction = (email) =>
  API.get(`/prediction/${encodeURIComponent(email)}`);

export const getRecoveryForecast = (email) =>
  API.get(`/prediction/recovery-forecast/${encodeURIComponent(email)}`);


// ============================================================
// HEALTH DATA
// ============================================================

export const addHealthData = (data) =>
  API.post("/health/add", data);

export const hData = (email) =>
  API.get(`/health/all/${encodeURIComponent(email)}`);


// ============================================================
// USER PROFILE
// ============================================================

export const getProfile = (email) =>
  API.get(`/users/profile/${encodeURIComponent(email)}`);

export const updateProfile = (email, data) =>
  API.put(
    `/users/profile/${encodeURIComponent(email)}`,
    data
  );


export const getWhatIf = (email, overrides) =>
  API.post(`/whatif/${email}`, { overrides });



export const getHealthTrends = (email) =>
  API.get(`/health/trends/${email}`);
// ============================================================
// EXPORT API INSTANCE
// ============================================================

export default API;