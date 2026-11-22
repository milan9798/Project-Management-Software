
import { useCallback, useEffect, useState } from "react";

import {
  Users,
  ShieldCheck,
  UserPlus,
  Search,
  RefreshCw,
  MoreHorizontal,
  // Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  X,
  CheckCircle2,
  CircleAlert,
  Loader2,
  UserRound,
  Shield,
  Power,
  AtSign,
  Settings2,
  FolderKanban,
  ClipboardList,
  Truck,
  Save,
    Trash2,
} from "lucide-react";

import api from "../../services/api";
import "./SettingsUsers.css";

const EMPTY_FORM = {
  name: "",
  login_id: "",
  password: "",
};

const PERMISSION_MODULES = [
  {
    key: "projects",
    title: "Project Management",
    description: "Control project records and project operations.",
    icon: FolderKanban,
    actions: [
      { key: "view", label: "View Projects" },
      { key: "create", label: "Create Projects" },
      { key: "edit", label: "Edit Projects" },
      { key: "delete", label: "Delete Projects" },
    ],
  },
  {
    key: "design_bom",
    title: "Design & BOM",
    description: "Control drawings, BOM items and revisions.",
    icon: ClipboardList,
    actions: [
      { key: "view_drawings", label: "View Drawings" },
      { key: "upload_drawing", label: "Upload Drawings" },
      { key: "view_bom", label: "View BOM" },
      { key: "create_bom", label: "Create BOM Items" },
      { key: "view_revisions", label: "View Revisions" },
      { key: "upload_revision", label: "Upload Revisions" },
      { key: "delete_revision", label: "Delete Revisions" },
    ],
  },
  {
    key: "dispatch",
    title: "Dispatch Management",
    description: "Control dispatch records and delivery operations.",
    icon: Truck,
    actions: [
      { key: "view", label: "View Dispatches" },
      { key: "create", label: "Create Dispatches" },
      { key: "update_status", label: "Update Dispatch Status" },
      { key: "delete", label: "Delete Dispatches" },
    ],
  },
];

const createEmptyPermissions = () => {
  const permissions = {};

  PERMISSION_MODULES.forEach((module) => {
    permissions[module.key] = {};

    module.actions.forEach((action) => {
      permissions[module.key][action.key] = false;
    });
  });

  return permissions;
};

const normalizePermissions = (savedPermissions) => {
  const normalized = createEmptyPermissions();

  if (!savedPermissions || typeof savedPermissions !== "object") {
    return normalized;
  }

  PERMISSION_MODULES.forEach((module) => {
    const savedModule = savedPermissions[module.key];

    if (!savedModule || typeof savedModule !== "object") return;

    module.actions.forEach((action) => {
      normalized[module.key][action.key] =
        savedModule[action.key] === true;
    });
  });

  return normalized;
};

export default function SettingsUsers({ user }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingPermissions, setSavingPermissions] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingUser, setEditingUser] = useState(null);

  const [permissionUser, setPermissionUser] = useState(null);
  const [permissions, setPermissions] = useState(
    createEmptyPermissions()
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const masterAdmin = user?.role === "master_admin";

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.getUsers();
      setUsers(response.users || []);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const adminUsers = users.filter(
    (item) => item.role === "admin"
  );

  const masterUsers = users.filter(
    (item) => item.role === "master_admin"
  );

  const activeUsers = users.filter(
    (item) => item.is_active
  );

  const filteredUsers = users.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      (item.name || "").toLowerCase().includes(query) ||
      (item.email || "").toLowerCase().includes(query) ||
      (item.login_id || "").toLowerCase().includes(query) ||
      (item.role || "").toLowerCase().includes(query)
    );
  });

  // CREATE ADMIN FORM

  const openCreateForm = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setShowPassword(false);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // EDIT ADMIN FORM

  // const openEditForm = (selectedUser) => {
  //   setEditingUser(selectedUser);

  //   setForm({
  //     name: selectedUser.name || "",
  //     login_id: selectedUser.login_id || "",
  //     email: selectedUser.email || "",
  //     password: "",
  //   });

  //   setShowPassword(false);
  //   setError("");
  //   setSuccess("");
  //   setShowForm(true);
  // };

  const openEditForm = (selectedUser) => {
  setEditingUser(selectedUser);

  setForm({
    name: selectedUser.name || "",
    login_id: selectedUser.login_id || "",
    password: "",
  });

  setShowPassword(false);
  setError("");
  setSuccess("");
  setShowForm(true);
   };


  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowPassword(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CREATE OR UPDATE ADMIN

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!masterAdmin) {
      setError("Only Master Admin can manage user accounts.");
      return;
    }

    const normalizedName = form.name.trim();
    const normalizedLoginId = form.login_id.trim().toLowerCase();

    // const normalizedEmail = form.email.trim().toLowerCase();

    if (!normalizedName || !normalizedLoginId) {
      setError("Please enter name and Login ID.");
      return;
    }

    if (!/^[a-z0-9_-]{3,50}$/.test(normalizedLoginId)) {
      setError(
        "Login ID must be 3-50 characters and use only letters, numbers, hyphens or underscores."
      );
      return;
    }



    // if (
    //   normalizedEmail &&
    //   !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    // ) {
    //   setError("Please enter a valid email address.");
    //   return;
    // }

    // if (normalizedEmail.length > 150) {
    //   setError("Email cannot exceed 150 characters.");
    //   return;
    // }







    if (!editingUser && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      form.password &&
      (form.password.length < 8 || form.password.length > 72)
    ) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }


    // const payload = {
    //   name: normalizedName,
    //   login_id: normalizedLoginId,
    //   email: normalizedEmail || null,
    // };


    const payload = {
    name: normalizedName,
    login_id: normalizedLoginId,
    };


    if (form.password) {
      payload.password = form.password;
    }

    setSubmitting(true);

    try {
      if (editingUser) {
        await api.updateUser(editingUser.id, payload);
        setSuccess("Admin account updated successfully.");
      } else {
        await api.createUser(payload);
        setSuccess("Admin account created successfully.");
      }

      setShowForm(false);
      setEditingUser(null);
      setForm(EMPTY_FORM);
      setShowPassword(false);

      await loadUsers();

    } catch (err) {
      setError(err.message || "Unable to save user account.");
    } finally {
      setSubmitting(false);
    }
  };



  // ACTIVATE OR DEACTIVATE ADMIN

  const handleToggleStatus = async (selectedUser) => {
    if (!masterAdmin) return;

    if (selectedUser.role === "master_admin") {
      setError("Master Admin account cannot be deactivated.");
      return;
    }

    const action = selectedUser.is_active
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${selectedUser.name}'s account?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.updateUser(selectedUser.id, {
        is_active: !selectedUser.is_active,
      });

      setSuccess(
        `${selectedUser.name}'s account ${
          action === "activate" ? "activated" : "deactivated"
        } successfully.`
      );

      await loadUsers();
    } catch (err) {
      setError(err.message || "Unable to update account status.");
    }
  };


  

// DELETE ADMIN ACCOUNT

const handleDeleteUser = async (selectedUser) => {
  if (!masterAdmin || selectedUser.role !== "admin") return;

  const confirmed = window.confirm(
    `Are you sure you want to permanently delete ${selectedUser.name}'s account?`
  );

  if (!confirmed) return;

  setError("");
  setSuccess("");
  setDeletingUserId(selectedUser.id);

  try {
    await api.deleteUser(selectedUser.id);

    setSuccess(
      `${selectedUser.name}'s account deleted successfully.`
    );

    await loadUsers();
  } catch (err) {
    setError(err.message || "Unable to delete admin account.");
  } finally {
    setDeletingUserId(null);
  }
};



  // OPEN PERMISSIONS MODAL

  const openPermissions = (selectedUser) => {
    if (!masterAdmin || selectedUser.role !== "admin") return;

    setError("");
    setSuccess("");

    setPermissionUser(selectedUser);

    setPermissions(
      normalizePermissions(selectedUser.permissions)
    );
  };

  const closePermissions = () => {
    if (savingPermissions) return;

    setPermissionUser(null);
    setPermissions(createEmptyPermissions());
  };

  // UPDATE SINGLE PERMISSION

  const handlePermissionChange = (moduleKey, actionKey, checked) => {
    setPermissions((previous) => ({
      ...previous,
      [moduleKey]: {
        ...previous[moduleKey],
        [actionKey]: checked,
      },
    }));
  };

  // SELECT OR CLEAR ALL ACTIONS IN A MODULE

  const handleModuleToggle = (module, checked) => {
    setPermissions((previous) => {
      const updatedModule = {};

      module.actions.forEach((action) => {
        updatedModule[action.key] = checked;
      });

      return {
        ...previous,
        [module.key]: updatedModule,
      };
    });
  };

  // SAVE ADMIN PERMISSIONS

  const handleSavePermissions = async () => {
    if (!masterAdmin || !permissionUser) return;

    setSavingPermissions(true);
    setError("");
    setSuccess("");

    try {
      await api.updateUserPermissions(
        permissionUser.id,
        permissions
      );

      setSuccess(
        `Permissions updated successfully for ${permissionUser.name}.`
      );

      setPermissionUser(null);
      setPermissions(createEmptyPermissions());

      await loadUsers();
    } catch (err) {
      setError(err.message || "Unable to save admin permissions.");
    } finally {
      setSavingPermissions(false);
    }
  };

  const countModulePermissions = (module) => {
    return module.actions.filter(
      (action) => permissions[module.key]?.[action.key] === true
    ).length;
  };

  const totalSelectedPermissions = PERMISSION_MODULES.reduce(
    (total, module) => total + countModulePermissions(module),
    0
  );

  return (
    <div className="settings-users-page">

      {/* PAGE HEADER */}

      <div className="su-page-header">
        <div>
          <div className="su-breadcrumb">
            Settings <span>/</span> User Management
          </div>

          <h1>User Management</h1>

          <p>
            Manage administrator accounts and access to your
            Topland Engine workspace.
          </p>
        </div>

        <button
          type="button"
          className="su-refresh-button"
          onClick={loadUsers}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* ALERTS */}

      {error && !showForm && !permissionUser && (
        <div className="su-alert su-alert-error">
          <CircleAlert size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="su-alert su-alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="su-summary-grid">

        <div className="su-summary-card">
          <div className="su-summary-icon su-icon-blue">
            <Users size={21} />
          </div>

          <div>
            <span>Total Users</span>
            <strong>{users.length}</strong>
            <small>Registered accounts</small>
          </div>
        </div>

        <div className="su-summary-card">
          <div className="su-summary-icon su-icon-purple">
            <ShieldCheck size={21} />
          </div>

          <div>
            <span>Master Admin</span>
            <strong>{masterUsers.length}</strong>
            <small>Full system control</small>
          </div>
        </div>

        <div className="su-summary-card">
          <div className="su-summary-icon su-icon-cyan">
            <UserRound size={21} />
          </div>

          <div>
            <span>Admin Accounts</span>
            <strong>{adminUsers.length} / 3</strong>
            <small>Maximum three administrators</small>
          </div>
        </div>

        <div className="su-summary-card">
          <div className="su-summary-icon su-icon-green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Active Users</span>
            <strong>{activeUsers.length}</strong>
            <small>Currently active accounts</small>
          </div>
        </div>

      </div>

      {/* USER MANAGEMENT PANEL */}

      <section className="su-panel">

        <div className="su-panel-header">
          <div>
            <h2>Administrator Accounts</h2>
            <p>
             Manage your Master Admin and three administrator accounts.
            </p>
          </div>

          {masterAdmin && (
            <button
              type="button"
              className="su-primary-button"
              onClick={openCreateForm}
              disabled={adminUsers.length >= 3}
            >
              <UserPlus size={18} />
              Create Admin
            </button>
          )}
        </div>

       {adminUsers.length >= 3 && masterAdmin && (

          <div className="su-limit-notice">
            <Shield size={17} />
           Manage your Master Admin and three administrator accounts.
          </div>
        )}

        <div className="su-table-toolbar">

          <div className="su-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name, Login ID, email or role..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <span className="su-result-count">
            {filteredUsers.length} accounts
          </span>

        </div>

        <div className="su-table-wrapper">

          <table className="su-users-table">

            <thead>
              <tr>
                <th>USER</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>CREATED</th>
                {masterAdmin && <th>ACTIONS</th>}
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan={masterAdmin ? 5 : 4}
                    className="su-empty-cell"
                  >
                    <Loader2 className="su-spin" size={22} />
                    <span>Loading user accounts...</span>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={masterAdmin ? 5 : 4}
                    className="su-empty-cell"
                  >
                    <Users size={25} />
                    <span>No user accounts found.</span>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item) => (
                  <tr key={item.id}>

                    <td>
                      <div className="su-user-cell">

                        <div className="su-avatar">
                          {(item.name || "U").charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{item.name}</strong>

                          <span>
                            {item.login_id
                              ? `Login ID: ${item.login_id}`
                              : item.email || "No Login ID"}
                          </span>

                          {item.email && item.login_id && (
                            <span>{item.email}</span>
                          )}
                        </div>

                      </div>
                    </td>

                    <td>
                      <span
                        className={`su-role-badge ${
                          item.role === "master_admin"
                            ? "su-role-master"
                            : "su-role-admin"
                        }`}
                      >
                        {item.role === "master_admin"
                          ? "Master Admin"
                          : "Admin"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`su-status-badge ${
                          item.is_active
                            ? "su-status-active"
                            : "su-status-inactive"
                        }`}
                      >
                        <span />
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    {masterAdmin && (
                      <td>
                        {item.role === "master_admin" ? (
                          <span className="su-protected-label">
                            <ShieldCheck size={15} />
                            Protected
                          </span>
                        ) : (

                          // <div className="su-action-buttons">

                          //   <button
                          //     type="button"
                          //     title="Manage permissions"
                          //     onClick={() => openPermissions(item)}
                          //   >
                          //     <Settings2 size={17} />
                          //   </button>

                          //   <button
                          //     type="button"
                          //     title="Edit account"
                          //     onClick={() => openEditForm(item)}
                          //   >
                          //     <MoreHorizontal size={18} />
                          //   </button>

                          //   <button
                          //     type="button"
                          //     title={
                          //       item.is_active
                          //         ? "Deactivate account"
                          //         : "Activate account"
                          //     }
                          //     onClick={() => handleToggleStatus(item)}
                          //   >
                          //     <Power size={17} />
                          //   </button>

                          // </div>

                        
              <div className="su-action-buttons">

            <button
                type="button"
                title="Manage permissions"
                onClick={() => openPermissions(item)}
                >
              <Settings2 size={17} />
             </button>

             <button
    type="button"
    title="Edit account"
    onClick={() => openEditForm(item)}
  >
    <MoreHorizontal size={18} />
                 </button>

          <button
    type="button"
    title={
      item.is_active
        ? "Deactivate account"
        : "Activate account"
    }
    onClick={() => handleToggleStatus(item)}
  >
    <Power size={17} />
         </button>

  {/* DELETE ADMIN ACCOUNT */}

      <button
    type="button"
    title="Delete account"
    aria-label="Delete account"
    onClick={() => handleDeleteUser(item)}
    disabled={deletingUserId !== null}
  >
    {deletingUserId === item.id ? (
      <Loader2 className="su-spin" size={17} />
    ) : (
      <Trash2 size={17} />
    )}
       </button>

                </div>
                         
             )}

               </td>
                    )}

                  </tr>
                ))
              )}

            </tbody>    
    
          </table>

        </div>

        <div className="su-panel-footer">
          <span>
            Showing {filteredUsers.length} of {users.length} accounts
          </span>

          <span>Secure administrator management</span>
        </div>

      </section>

      {/* CREATE / EDIT ADMIN MODAL */}

      {showForm && (
        <div
          className="su-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >

          <div
            className="su-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="su-modal-title"
          >

            <div className="su-modal-header">

              <div>
                <div className="su-modal-icon">
                  <UserPlus size={21} />
                </div>

                <h2 id="su-modal-title">
                  {editingUser
                    ? "Edit Admin Account"
                    : "Create Admin Account"}
                </h2>

                <p>
                  {editingUser
                    ? "Update administrator account information."
                    : "Create Admin 2 or Admin 3 for your workspace."}
                </p>
              </div>

              <button
                type="button"
                className="su-close-button"
                onClick={closeForm}
                disabled={submitting}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              {error && (
                <div className="su-alert su-alert-error">
                  <CircleAlert size={17} />
                  <span>{error}</span>
                </div>
              )}

              <label className="su-form-label">
                Full Name

                <div className="su-input-wrapper">
                  <UserRound size={18} />

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter administrator name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>
              </label>

              <label className="su-form-label">
                Login ID

                <div className="su-input-wrapper">
                  <AtSign size={18} />

                  <input
                    type="text"
                    name="login_id"
                    placeholder="Example: admin2"
                    value={form.login_id}
                    onChange={handleChange}
                    maxLength={50}
                    minLength={3}
                   pattern="[a-zA-Z0-9_\-]+"
                    autoComplete="username"
                    required
                  />
                </div>
              </label>

              {/* <label className="su-form-label">
                Email Address (Optional)

                <div className="su-input-wrapper">
                  <Mail size={18} />

                  <input
                    type="email"
                    name="email"
                    placeholder="admin@company.com"
                    value={form.email}
                    onChange={handleChange}
                    maxLength={150}
                    autoComplete="email"
                  />
                </div>
              </label> */}



              <label className="su-form-label">
                {editingUser
                  ? "New Password (Optional)"
                  : "Password"}

                <div className="su-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder={
                      editingUser
                        ? "Leave blank to keep current password"
                        : "Minimum 8 characters"
                    }
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    maxLength={72}
                    required={!editingUser}
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    className="su-password-toggle"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>
              </label>

              <div className="su-role-info">
                <ShieldCheck size={18} />

                <div>
                  <strong>Role: Admin</strong>

                  <span>
                    Normal administrator account. Master Admin retains
                    full system control.
                  </span>
                </div>
              </div>

              <div className="su-modal-actions">

                <button
                  type="button"
                  className="su-secondary-button"
                  onClick={closeForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="su-primary-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="su-spin" size={17} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      {editingUser
                        ? "Save Changes"
                        : "Create Admin"}
                    </>
                  )}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* ADMIN PERMISSIONS MODAL */}

      {permissionUser && (
        <div
          className="su-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closePermissions();
            }
          }}
        >

          <div
            className="su-permission-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="su-permission-title"
          >

            <div className="su-permission-header">

              <div className="su-permission-heading">
                <div className="su-modal-icon">
                  <Settings2 size={21} />
                </div>

                <div>
                  <h2 id="su-permission-title">
                    Manage Permissions
                  </h2>

                  <p>
                    Assign module access to {permissionUser.name}.
                  </p>

                  <span className="su-permission-login">
                    Login ID: {permissionUser.login_id || "Not assigned"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="su-close-button"
                onClick={closePermissions}
                disabled={savingPermissions}
              >
                <X size={20} />
              </button>

            </div>

            <div className="su-permission-summary">
              <div>
                <ShieldCheck size={19} />

                <span>
                  <strong>{totalSelectedPermissions}</strong>
                  {" "}permissions selected
                </span>
              </div>

              <span className="su-permission-summary-note">
                Only selected actions will be allowed.
              </span>
            </div>

            {error && (
              <div className="su-alert su-alert-error">
                <CircleAlert size={17} />
                <span>{error}</span>
              </div>
            )}

            <div className="su-permission-modules">

              {PERMISSION_MODULES.map((module) => {
                const ModuleIcon = module.icon;
                const selectedCount = countModulePermissions(module);
                const allSelected =
                  selectedCount === module.actions.length;

                return (
                  <section
                    className="su-permission-module"
                    key={module.key}
                  >

                    <div className="su-permission-module-header">

                      <div className="su-permission-module-title">
                        <div className="su-permission-module-icon">
                          <ModuleIcon size={19} />
                        </div>

                        <div>
                          <h3>{module.title}</h3>
                          <p>{module.description}</p>
                        </div>
                      </div>

                      <label className="su-select-all">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={(event) =>
                            handleModuleToggle(
                              module,
                              event.target.checked
                            )
                          }
                        />

                        <span>
                          {allSelected ? "Clear all" : "Select all"}
                        </span>
                      </label>

                    </div>

                    <div className="su-permission-actions">

                      {module.actions.map((action) => (
                        <label
                          className="su-permission-option"
                          key={action.key}
                        >

                          <input
                            type="checkbox"
                            checked={
                              permissions[module.key]?.[action.key] === true
                            }
                            onChange={(event) =>
                              handlePermissionChange(
                                module.key,
                                action.key,
                                event.target.checked
                              )
                            }
                          />

                          <span className="su-custom-checkbox">
                            <CheckCircle2 size={15} />
                          </span>

                          <span className="su-permission-option-label">
                            {action.label}
                          </span>

                        </label>
                      ))}

                    </div>

                    <div className="su-module-permission-footer">
                      {selectedCount} of {module.actions.length} permissions enabled
                    </div>

                  </section>
                );
              })}

            </div>

            <div className="su-permission-warning">
              <Shield size={17} />

              <span>
                Settings & Users access is reserved for Master Admin
                and cannot be assigned to normal Admin accounts.
              </span>
            </div>

            <div className="su-permission-footer">

              <button
                type="button"
                className="su-secondary-button"
                onClick={closePermissions}
                disabled={savingPermissions}
              >
                Cancel
              </button>

              <button
                type="button"
                className="su-primary-button"
                onClick={handleSavePermissions}
                disabled={savingPermissions}
              >
                {savingPermissions ? (
                  <>
                    <Loader2 className="su-spin" size={17} />
                    Saving Permissions...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Permissions
                  </>
                )}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
} 
