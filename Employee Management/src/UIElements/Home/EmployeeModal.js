import React, { useEffect, useState } from "react";
import "./common.css";
import { FaPlus, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { useCustomContext } from "../CustomComponents/CustomComponents";
import { apiGet, apiPost, apiPut, apiDelete } from "../utils/apiUtility";

function EmployeeModal({ editData, mode, onClose, onSave }) {
  const [form, setForm] = useState({
    id: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    hireDate: "",
    salary: "",
    departmentId: "",
  });
    const [departments,setDepartments]=useState([]);

  // const departments = [
  //   { id: 1, name: "HR" },
  //   { id: 2, name: "Finance" },
  //   { id: 3, name: "IT" },
  //   { id: 4, name: "Marketing" },
  //   { id: 5, name: "Sales" },
  //   { id: 6, name: "Operations" },
  //   { id: 7, name: "Customer Support" },
  //   { id: 8, name: "Research & Development" },
  // ];
      const fetchDepartments = async () => {
      try {
        const data = await apiGet("/Employee/Departments");
        setDepartments(data.data || []);
      } catch (error) {
        console.error("Error fetching employees:", error);
        alert("⚠️ Failed to load employee list.");
      }
    };
  
    useEffect(()=>
    {
      fetchDepartments();
    },[])

  useEffect(() => {
    if (editData) {
      setForm({
        id: editData.id || editData.Emp_Id || "",
        firstName: editData.firstName || editData.FirstName || "",
        lastName: editData.lastName || editData.LastName || "",
        email: editData.email || editData.Email || "",
        phone: editData.phone || editData.Ph_Number || "",
        address: editData.address || editData.Address || "",
        hireDate: (editData.hireDate || editData.HireDate || "").split("T")[0],
        salary: editData.salary || editData.Salary || "",
        departmentId: editData.departmentId ,
      });
    }
  }, [editData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const isView = mode === "view";

  const handleSaveClick = () => {
    if (!form.firstName || !form.lastName || !form.email) {
      alert("Please fill out all required fields.");
      return;
    }
    onSave(form);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h3>
            {mode === "add" && "Add Employee"}
            {mode === "edit" && "Edit Employee"}
            {mode === "view" && "Employee Details"}
          </h3>
          <span className="close-icon" onClick={onClose}>✖</span>
        </div>

        <div className="modal-body">
          <div className="form-grid">
            <Field label="First Name" name="firstName" value={form.firstName} onChange={handleChange} disabled={isView} />
            <Field label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} disabled={isView} />
            <Field label="Email" name="email" value={form.email} onChange={handleChange} disabled={isView} />
            <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} disabled={isView} />
            <Field label="Address" name="address" value={form.address} onChange={handleChange} disabled={isView} />
            <Field label="Hire Date" name="hireDate" type="date" value={form.hireDate} onChange={handleChange} disabled={isView} />
            <Field label="Salary" name="salary" type="number" value={form.salary} onChange={handleChange} disabled={isView} />
            <div className="form-field">
              <label>Department</label>
              <select name="departmentId" value={form.departmentId} onChange={handleChange} disabled={isView}>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.departmentName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          {mode !== "view" && (
            <button className="primary-btn" onClick={handleSaveClick}>
              {mode === "add" ? "Add" : "Update"}
            </button>
          )}
          <button className="secondary-btn" onClick={onClose}>
            {mode === "view" ? "Close" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, disabled, type = "text" }) {
  return (
    <div className="form-field">
      <label>{label}</label>
      <input
        type={type}
        name={name}
        value={value || ""}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}

export default EmployeeModal;
