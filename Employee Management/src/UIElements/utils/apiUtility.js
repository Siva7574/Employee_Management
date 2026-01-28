// api.js

import { API_BASE_URL } from "../endpoint";

const BASE_URL = API_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
};

// ✅ Try to refresh access token
const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${BASE_URL}/auth/refresh?refreshToken=${refreshToken}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) return false;

    const data = await res.json();
    if (data.token) {
      localStorage.setItem("accessToken", data.token);
      return true;
    }

    return false;
  } catch (err) {
    console.error("Refresh failed:", err);
    return false;
  }
};

// ✅ Clear session + alert user + refresh app
// ✅ Clear session + stop execution
const terminateSession = (showAlert, onSignout, message) => {
  const keysToKeep = ["rememberMe", "rememberedEmail", "rememberedPassword"];

  // Clear everything except remembered credentials
  Object.keys(localStorage).forEach((key) => {
    if (!keysToKeep.includes(key)) {
      localStorage.removeItem(key);
    }
  });

  // Call signout callback
  if (onSignout) onSignout();

  // Show alert if provided, then reload app
  if (showAlert) {
    showAlert(message, [
      {
        label: "Ok",
        color: "var(--buttonColor)",
        onClick: () => {
          // Reload the entire app
          window.location.reload();
        },
      },
    ]);
  } else {
    // Reload immediately if no alert
    window.location.reload();
  }

  // ⛔ Stop execution strictly here
  throw new Error("Session terminated"); // <-- stops all further code in fetchWithAuth
};



// ✅ Main fetch wrapper (handles all errors inside)
const fetchWithAuth = async (endpoint, options = {}, showAlert, onSignout) => {
  try {
    let res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: getAuthHeaders(),
    });

    // Token expired
    if (res.status === 401) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        res = await fetch(`${BASE_URL}${endpoint}`, {
          ...options,
          headers: getAuthHeaders(),
        });
      } else {
        terminateSession(showAlert, onSignout, "Session expired. Please sign in again.");
        return; // stop here
      }
    }

    // Server or network error
    if (!res.ok) {
      if (res.status >= 500 || res.status === 0) {
        terminateSession(showAlert, onSignout, "Unable to connect to the server.");
        return;
      }

      const errorText = await res.text();
      if (showAlert) {
        showAlert(`⚠️ ${errorText || "Unexpected error occurred."}`, [
          { label: "Ok", color: "var(--buttonColor)", onClick: () => {} },
        ]);
      }
      return;
    }

    // ✅ Success
    return await res.json();
  } catch (err) {
    console.error("Network error:", err);
    terminateSession(showAlert, onSignout, "Unable to connect to the server.");
    return;
  }
};

// ✅ Exported API methods
export const apiGet = (endpoint, showAlert, onSignout) =>
  fetchWithAuth(endpoint, { method: "GET" }, showAlert, onSignout);

export const apiPost = (endpoint, data, showAlert, onSignout) =>
  fetchWithAuth(endpoint, { method: "POST", body: JSON.stringify(data), headers: getAuthHeaders() }, showAlert, onSignout);

export const apiPut = (endpoint, data, showAlert, onSignout) =>
  fetchWithAuth(endpoint, { method: "PUT", body: JSON.stringify(data), headers: getAuthHeaders() }, showAlert, onSignout);

export const apiDelete = (endpoint, showAlert, onSignout) =>
  fetchWithAuth(endpoint, { method: "DELETE", headers: getAuthHeaders() }, showAlert, onSignout);
