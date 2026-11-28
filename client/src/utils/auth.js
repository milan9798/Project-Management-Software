
export function getAuthToken() {
  try {
    const saved =
      localStorage.getItem("topland_auth") ||
      sessionStorage.getItem("topland_auth");

    if (!saved) return null;

    const authData = JSON.parse(saved);

    return authData?.token || null;
  } catch (error) {
    console.error("Auth token read error:", error);
    return null;
  }
}
