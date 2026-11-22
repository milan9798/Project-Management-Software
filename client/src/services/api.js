// const API_BASE_URL = (
//   import.meta.env.VITE_API_URL || "http://localhost:5000/api"
// ).replace(/\/+$/, "");

// Read JWT token from the existing login session


// const getAuthToken = () => {
//   const storedAuth =
//     localStorage.getItem("topland_auth") ||
//     sessionStorage.getItem("topland_auth");

//   if (!storedAuth) return null;

//   try {
//     const auth = JSON.parse(storedAuth);
//     return auth.token || null;
//   } catch {
//     return storedAuth;
//   }
// };

// Common API request function

// const request = async (endpoint, options = {}) => {
//   const token = options.skipAuth ? null : getAuthToken();
//   const { skipAuth, ...requestOptions } = options;

//   const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//     ...requestOptions,
//     headers: {
//       "Content-Type": "application/json",
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//       ...requestOptions.headers,
//     },
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Something went wrong.");
//   }

//   return data;
// };

// const api = {
//   // LOGIN
//   async login(identifier, password) {
//     const normalizedIdentifier = identifier.trim().toLowerCase();

//     return request("/auth/login", {
//       method: "POST",
//       skipAuth: true,
//       body: JSON.stringify({
//         email: normalizedIdentifier,
//         loginId: normalizedIdentifier,
//         password,
//       }),
//     });
//   },

//   // USERS
//   async getUsers() {
//     return request("/users");
//   },

//   async createUser(userData) {
//     return request("/users", {
//       method: "POST",
//       body: JSON.stringify(userData),
//     });
//   },

//   async updateUser(userId, userData) {
//     return request(`/users/${userId}`, {
//       method: "PUT",
//       body: JSON.stringify(userData),
//     });
//   },

//   async updateUserPermissions(userId, permissions) {
//     return request(`/users/${userId}/permissions`, {
//       method: "PUT",
//       body: JSON.stringify({ permissions }),
//     });
//   },

//   // PROJECTS
  
//   async getProjects() {
//     return request("/projects");
//   },

//   async createProject(projectData) {
//     return request("/projects", {
//       method: "POST",
//       body: JSON.stringify(projectData),
//     });
//   },

//   async updateProject(projectId, projectData) {
//     return request(`/projects/${projectId}`, {
//       method: "PUT",
//       body: JSON.stringify(projectData),
//     });
//   },

//   async deleteProject(projectId) {
//     return request(`/projects/${projectId}`, {
//       method: "DELETE",
//     });
//   },
// };

// export default a



















const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

// Read JWT token from existing login session
const getAuthToken = () => {
  const storedAuth =
    localStorage.getItem("topland_auth") ||
    sessionStorage.getItem("topland_auth");

  if (!storedAuth) return null;

  try {
    const auth = JSON.parse(storedAuth);
    return auth.token || null;
  } catch {
    return storedAuth;
  }
};

// Clear authentication from both storages
const clearAuthSession = () => {
  localStorage.removeItem("topland_auth");
  sessionStorage.removeItem("topland_auth");
};

// Handle expired or invalid session
const handleUnauthorized = () => {
  clearAuthSession();

  // Prevent redirect loop if already on login page
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
};

// Common API request function
const request = async (endpoint, options = {}) => {
  const token = options.skipAuth ? null : getAuthToken();
  const { skipAuth, ...requestOptions } = options;

  const isFormData = requestOptions.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...requestOptions.headers,
  };

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...requestOptions,
      headers,
    });
  } catch (error) {
    throw new Error(
      "Unable to connect to the server. Please check your internet connection."
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  // Permanent session expiry handling
  if (response.status === 401 && !skipAuth) {
    handleUnauthorized();

    throw new Error(
      data.message || "Session expired. Please login again."
    );
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

const api = {
  // LOGIN
  async login(identifier, password) {
    const normalizedIdentifier = identifier.trim().toLowerCase();

    return request("/auth/login", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({
        email: normalizedIdentifier,
        loginId: normalizedIdentifier,
        password,
      }),
    });
  },

  // USERS
  async getUsers() {
    return request("/users");
  },

  async createUser(userData) {
    return request("/users", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  async updateUser(userId, userData) {
    return request(`/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    });
  },

  async updateUserPermissions(userId, permissions) {
    return request(`/users/${userId}/permissions`, {
      method: "PUT",
      body: JSON.stringify({ permissions }),
    });
  },


   // DELETE ADMIN USER
async deleteUser(userId) {
  return request(`/users/${userId}`, {
    method: "DELETE",
  });
},


  // PROJECTS
  async getProjects() {
    return request("/projects");
  },

  async createProject(projectData) {
    return request("/projects", {
      method: "POST",
      body: JSON.stringify(projectData),
    });
  },

  async updateProject(projectId, projectData) {
    return request(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify(projectData),
    });
  },

  async deleteProject(projectId) {
    return request(`/projects/${projectId}`, {
      method: "DELETE",
    });
  },
};

export default api;
