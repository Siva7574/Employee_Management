import React, { useState, useEffect } from "react";
import EmployeeModal from "./EmployeeModal";
import "./common.css";
import { apiGet, apiPost, apiPut, apiDelete } from "../utils/apiUtility";
import { FaPlus, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { useCustomContext } from "../CustomComponents/CustomComponents";

function Home({ showIconsOnly }) {
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [mode, setMode] = useState("add");
    const { showAlert } = useCustomContext();

    const [departments,setDepartments]=useState([]);

  const departmentMap = {
    1: "HR",
    2: "Finance",
    3: "IT",
    4: "Marketing",
    5: "Sales",
    6: "Operations",
    7: "Customer Support",
    8: "Research & Development",
  };

  const fetchEmployees = async () => {
    try {
      const data = await apiGet("/Employee/Get_EmployeeList");
      setEmployees(data.data || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
      alert("⚠️ Failed to load employee list.");
    }
  };

    const fetchDepartments = async () => {
    try {
      const data = await apiGet("/Employee/Departments");
      setDepartments(data.data || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
      alert("⚠️ Failed to load employee list.");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  const handleSave = async (formData) => {
    try {
      const userId = localStorage.getItem("userId");
      const payload = {
        userId: userId ? parseInt(userId) : 3,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        hireDate: formData.hireDate,
        salary: parseFloat(formData.salary || 0),
        departmentId: parseInt(formData.departmentId),
      };

      if (mode === "add") {
        await apiPost("/Employee/AddEmployee", payload);
        alert("✅ Employee added successfully!");
      } else if (mode === "edit") {
        const updatePayload = { id: formData.id || formData.Emp_Id, ...payload };
        await apiPut("/Employee/Update_Employee", updatePayload);
        alert("✅ Employee updated successfully!");
      }

      setShowModal(false);
      fetchEmployees();
    } catch (error) {
      console.error("Error saving employee:", error);
      alert("❌ Failed to save employee. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    showAlert("Are you sure you want to delete this employee?", [
      {
        label: "Yes",
        color: "#2563eb",
        onClick: async () => {
          try {
            await apiDelete(`/Employee/DeleteEmployee/${id}`);
            showAlert("🗑️ Employee deleted successfully!", [
              { label: "OK", color: "#10b981", onClick: () => {} },
            ]);
            fetchEmployees();
          } catch (error) {
            console.error("Error deleting employee:", error);
            showAlert("❌ Failed to delete employee.", [
              { label: "OK", color: "#ef4444", onClick: () => {} },
            ]);
          }
        },
      },
      { label: "No", color: "red", onClick: () => {} },
    ]);
  };

  const openAdd = () => {
    setEditData(null);
    setMode("add");
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setEditData(emp);
    setMode("edit");
    setShowModal(true);
  };

  const openView = (emp) => {
    setEditData(emp);
    setMode("view");
    setShowModal(true);
  };

  return (
    <div className={`main-content ${showIconsOnly ? "icons-only" : ""}`}>
      <div className="employee-container">
        {/* Header */}
        <div className="employee-header">
          <div>
            <h2>👥 Employee Management</h2>
            <p className="subtitle">Manage and maintain employee information efficiently</p>
          </div>
          <button className="primary-btn" onClick={openAdd}>
            <FaPlus /> &nbsp; Add Employee
          </button>
        </div>

        {/* Table */}
        <div className="table-card">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.length > 0 ? (
                employees.map((emp, index) => (
                  <tr key={emp.id || emp.Emp_Id} className={index % 2 === 0 ? "even-row" : "odd-row"}>
                    <td>{emp.id || emp.Emp_Id}</td>
                    <td>{`${emp.firstName || emp.FirstName} ${emp.lastName || emp.LastName}`}</td>
                    <td>{emp.email || emp.Email}</td>
                    <td>{departmentMap[emp.departmentId] || emp.departmentName || "—"}</td>
                    <td className="action-icons">
                      <FaEye title="View" className="icon view-icon" onClick={() => openView(emp)} />
                      <FaEdit title="Edit" className="icon edit-icon" onClick={() => openEdit(emp)} />
                      <FaTrash title="Delete" className="icon delete-icon" onClick={() => handleDelete(emp.id || emp.Emp_Id)} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">No employees found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {showModal && (
          <EmployeeModal
            editData={editData}
            mode={mode}
            onClose={() => setShowModal(false)}
            onSave={handleSave}
          />
        )}
      </div>
    </div>
  );
}

export default Home;
