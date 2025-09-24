import { useState, useEffect } from "react";
import "../pagescss/adminpage.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [employees, setEmployees] = useState([]);
  const [hrAccounts, setHrAccounts] = useState([]);
  const [signupRequests, setSignupRequests] = useState([]);
  const [requestFilter, setRequestFilter] = useState({ role: "all", department: "all" });
  const [employeeFilter, setEmployeeFilter] = useState({ department: "all", status: "all" });
  const [hrFilter, setHrFilter] = useState({ status: "all" });
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showAddHr, setShowAddHr] = useState(false);
  const [showEditEmployee, setShowEditEmployee] = useState(false);
  const [showEditHr, setShowEditHr] = useState(false);

  const [newEmployee, setNewEmployee] = useState({
    name: "",
    username: "",
    password: "",
    email: "",
    mobile: "",
    gender: "",
    department: "",
    position: "",
    joinDate: "",
    role: "employee",
  });

  const [newHr, setNewHr] = useState({
    name: "",
    username: "",
    password: "",
    email: "",
    mobile: "",
    gender: "",
    department: "HR",
    position: "",
    joinDate: "",
    role: "hr",
  });

  const [editEmployee, setEditEmployee] = useState({
    id: "",
    name: "",
    username: "",
    password: "",
    email: "",
    mobile: "",
    gender: "",
    department: "",
    position: "",
    joinDate: "",
    status: "",
  });

  const [editHr, setEditHr] = useState({
    id: "",
    name: "",
    username: "",
    password: "",
    email: "",
    mobile: "",
    gender: "",
    department: "HR",
    position: "",
    joinDate: "",
    status: "",
  });

  // Base API URL
  const API_BASE = "http://localhost:9013/api";

  // Fetch data on mount
  useEffect(() => {
    fetchEmployees();
    fetchHrAccounts();
    fetchSignupRequests();
  }, []);

  const fetchEmployees = async () => {
    const res = await fetch(`${API_BASE}/employees`);
    const data = await res.json();
    setEmployees(data);
  };

  const fetchHrAccounts = async () => {
    const res = await fetch(`${API_BASE}/hr/accounts`);
    const data = await res.json();
    setHrAccounts(data);
  };

  const fetchSignupRequests = async () => {
    const empRes = await fetch(`${API_BASE}/employees/pending`);
    const empData = await empRes.json();

    const hrRes = await fetch(`${API_BASE}/hr/pending`);
    const hrData = await hrRes.json();

    const combined = [
      ...empData.map((e) => ({ ...e, role: "employee" })),
      ...hrData.map((h) => ({ ...h, role: "hr" })),
    ];
    setSignupRequests(combined);
  };

  // Stats
  const stats = {
    totalEmployees: employees.length,
    activeEmployees: employees.filter((emp) => emp.status === "approved").length,
    onLeave: employees.filter((emp) => emp.status === "on_leave").length,
    departments: [...new Set(employees.map((emp) => emp.department))].length,
    hrAccounts: hrAccounts.length,
    pendingRequests: signupRequests.length,
  };

  // Filter functions
  const filterRequests = () => signupRequests.filter((request) => {
    if (requestFilter.role !== "all" && request.role !== requestFilter.role) return false;
    if (requestFilter.department !== "all" && request.department !== requestFilter.department) return false;
    return true;
  });

  const filterEmployees = () => employees.filter((emp) => {
    if (employeeFilter.department !== "all" && emp.department !== employeeFilter.department) return false;
    if (employeeFilter.status !== "all" && emp.status !== employeeFilter.status) return false;
    return true;
  });

  const filterHrAccounts = () => hrAccounts.filter((hr) => {
    if (hrFilter.status !== "all" && hr.status !== hrFilter.status) return false;
    return true;
  });

  // Input change handlers
  const handleEmployeeInputChange = (e) => setNewEmployee({ ...newEmployee, [e.target.name]: e.target.value });
  const handleHrInputChange = (e) => setNewHr({ ...newHr, [e.target.name]: e.target.value });
  const handleEditEmployeeInputChange = (e) => setEditEmployee({ ...editEmployee, [e.target.name]: e.target.value });
  const handleEditHrInputChange = (e) => setEditHr({ ...editHr, [e.target.name]: e.target.value });

  // Add employee
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    const response = await fetch(`${API_BASE}/employees/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEmployee),
    });
    if (response.ok) {
      const data = await response.json();
      await fetch(`${API_BASE}/employees/approve/${data.id}`, { method: "POST" });
      fetchEmployees();
      fetchSignupRequests();
      setShowAddEmployee(false);
      setNewEmployee({
        name: "", username: "", password: "", email: "", mobile: "", gender: "",
        department: "", position: "", joinDate: "", role: "employee",
      });
    }
  };

  // Add HR
  const handleAddHr = async (e) => {
    e.preventDefault();
    const response = await fetch(`${API_BASE}/hr/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newHr),
    });
    if (response.ok) {
      const data = await response.json();
      await fetch(`${API_BASE}/hr/approve/${data.id}`, { method: "POST" });
      fetchHrAccounts();
      fetchSignupRequests();
      setShowAddHr(false);
      setNewHr({
        name: "", username: "", password: "", email: "", mobile: "", gender: "",
        department: "HR", position: "", joinDate: "", role: "hr",
      });
    }
  };

  // Edit handlers
  const handleEditEmployee = (employee) => {
    setEditEmployee({ ...employee });
    setShowEditEmployee(true);
  };

  const handleEditHr = (hr) => {
    setEditHr({ ...hr });
    setShowEditHr(true);
  };

  // Update employee
  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE}/employees/${editEmployee.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editEmployee),
    });
    fetchEmployees();
    setShowEditEmployee(false);
  };

  // Update HR
  const handleUpdateHr = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE}/hr/${editHr.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editHr),
    });
    fetchHrAccounts();
    setShowEditHr(false);
  };

  // Delete employee
  const handleDeleteEmployee = async (id) => {
    await fetch(`${API_BASE}/employees/${id}`, { method: "DELETE" });
    fetchEmployees();
  };

  // Delete HR
  const handleDeleteHr = async (id) => {
    await fetch(`${API_BASE}/hr/${id}`, { method: "DELETE" });
    fetchHrAccounts();
  };

  // Approve/Reject signup request
  const handleApproveRequest = async (request) => {
    const url = request.role === "employee"
      ? `${API_BASE}/employees/approve/${request.id}`
      : `${API_BASE}/hr/approve/${request.id}`;
    await fetch(url, { method: "POST" });
    fetchSignupRequests();
    fetchEmployees();
    fetchHrAccounts();
  };

  const handleRejectRequest = async (request) => {
    const url = request.role === "employee"
      ? `${API_BASE}/employees/reject/${request.id}`
      : `${API_BASE}/hr/reject/${request.id}`;
    await fetch(url, { method: request.role === "employee" ? "DELETE" : "DELETE" });
    fetchSignupRequests();
  };

  // Return JSX (no changes needed for the layout)
  return (
    <div className="admin-dashboard">
      {/* Sidebar + Main content */}
      {/* ... (keep the existing JSX unchanged) ... */}
    </div>
  );
};

export default AdminDashboard;
