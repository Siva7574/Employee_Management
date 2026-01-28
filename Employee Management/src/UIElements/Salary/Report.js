import React, { useEffect, useState } from "react";
import "./Report.css";
import { apiGet, apiPost } from "../utils/apiUtility";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const Reports = ({ showIconsOnly }) => {
  const [activeTab, setActiveTab] = useState("Employee Directory");
  const [empdirectory, setEmployeeDirectory] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [ToDate, setToDate] = useState("");
  const [department, setDepartment] = useState("");
  const [attendanceList, setAttendanceList] = useState([]);
  const [salaryFromDate, setSalaryFromDate] = useState("");
  const [salaryToDate, setSalarytoDate] = useState("");
  const [salariesList, setSalariesList] = useState([]);
// ✅ Add these states at the top
const [departmentsforAttendance, setDepartmentsforAttendance] = useState([]);
const [departmentsforSalary, setDepartmentsforSalary] = useState([]);

  // ---------------- FETCH EMPLOYEES ----------------
  const fetchEmployees = async () => {
    try {
      const data = await apiGet("/Employee/Get_EmployeeList");
      setEmployeeDirectory(data.data || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
      alert("⚠️ Failed to load employee list.");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (activeTab === "Attendance") fetchAttendance();
    if (activeTab === "Salary") fetchSalary();
  }, [activeTab]);

  // ---------------- FETCH ATTENDANCE ----------------
  const fetchAttendance = async (from = null, to = null, dept = null) => {
    try {
      const query = `?from=${from || ""}&to=${to || ""}&department=${dept || ""}`;
      const response = await apiPost(`/Employee/Attendance_Report${query}`);

      if (response.isSuccess && response.data?.length > 0) {
        setAttendanceList(response.data);
      } else {
        setAttendanceList([]);
        console.warn("⚠️ Attendance:", response.endUserMessage);
      }
    } catch (error) {
      console.error("❌ Error fetching attendance:", error);
    }
  };

  // ---------------- FETCH SALARY ----------------
  const fetchSalary = async (from = null, to = null, dept = null) => {
    try {
      const query = `?from=${from || ""}&to=${to || ""}&department=${dept || ""}`;
      const response = await apiPost(`/Employee/Salary_Report${query}`);

      if (response.isSuccess && response.data?.length > 0) {
        setSalariesList(response.data);
      } else {
        setSalariesList([]);
        console.warn("⚠️ Salary:", response.endUserMessage);
      }
    } catch (error) {
      console.error("❌ Error fetching salary:", error);
    }
  };

const fetchDepartments = async () => {
  try {
    const data = await apiGet("/Employee/Departments");
    if (data.isSuccess && Array.isArray(data.data)) {
      setDepartmentsforAttendance(data.data);
      setDepartmentsforSalary(data.data);
    } else {
      console.warn("⚠️ Department data not found");
    }
  } catch (error) {
    console.error("Error fetching departments:", error);
    alert("⚠️ Failed to load department list.");
  }
};


  const tabs = ["Employee Directory", "Departments", "Attendance", "Salary"];

  // ---------------- EXPORT EXCEL ----------------
// ---------------- EXPORT EXCEL ----------------
const handleExportExcel = () => {
  let dataToExport = [];
  let sheetName = "";

  if (activeTab === "Employee Directory") {
    dataToExport = empdirectory.map(emp => ({
      "Emp ID": emp.id || emp.Emp_Id,
      "Name": `${emp.firstName || emp.FirstName} ${emp.lastName || emp.LastName}`,
      "Email": emp.email || emp.Email,
      "Department": emp.departmentName || 
                    departmentsforAttendance.find(d => d.id === emp.departmentId)?.departmentName || 
                    "—",
    }));
    sheetName = "Employee Directory";

  } else if (activeTab === "Attendance") {
    dataToExport = attendanceList.map(r => ({
      "Employee Name": `${r.firstName} ${r.lastName}`,
      "Email": r.email,
      "Department": r.departmentName || 
                    departmentsforAttendance.find(d => d.id === r.departmentId)?.departmentName || 
                    "—",
      "Date": r.attendanceDate,
      "Check-In": r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : "-",
      "Check-Out": r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString() : "-",
      "Status":
        r.status === 1 ? "Present" :
        r.status === 2 ? "Absent" :
        r.status === 3 ? "Leave" :
        r.status === 4 ? "Late" : "Unknown",
    }));
    sheetName = "Attendance";

  } else if (activeTab === "Salary") {
    dataToExport = salariesList.map(r => ({
      "Employee Name": `${r.firstName} ${r.lastName}`,
      "Email": r.email,
      "Department": r.departmentName || 
                    departmentsforSalary.find(d => d.id === r.departmentId)?.departmentName || 
                    "—",
      "Salary": r.salary,
      "Effective Date": new Date(r.effectiveDate).toLocaleDateString(),
    }));
    sheetName = "Salary";
  }

  if (dataToExport.length === 0) {
    alert(`⚠️ No data to export for ${sheetName}`);
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  saveAs(
    new Blob([excelBuffer], { type: "application/octet-stream" }),
    `${sheetName}.xlsx`
  );
};


  // ---------------- EXPORT PDF ----------------
const handleExportPDF = () => {
  const doc = new jsPDF();
  let title = "";
  let columns = [];
  let rows = [];

  if (activeTab === "Employee Directory") {
    title = "Employee Directory";
    columns = ["Emp ID", "Name", "Email", "Department"];
    rows = empdirectory.map(emp => [
      emp.id || emp.Emp_Id,
      `${emp.firstName || emp.FirstName} ${emp.lastName || emp.LastName}`,
      emp.email || emp.Email,
      emp.departmentName ||
        departmentsforAttendance.find(d => d.id === emp.departmentId)?.departmentName ||
        "—",
    ]);

  } else if (activeTab === "Attendance") {
    title = "Attendance";
    columns = ["Name", "Email", "Department", "Date", "Check-In", "Check-Out", "Status"];
    rows = attendanceList.map(r => [
      `${r.firstName} ${r.lastName}`,
      r.email,
      r.departmentName ||
        departmentsforAttendance.find(d => d.id === r.departmentId)?.departmentName ||
        "—",
      r.attendanceDate,
      r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : "-",
      r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString() : "-",
      r.status === 1 ? "Present" :
      r.status === 2 ? "Absent" :
      r.status === 3 ? "Leave" :
      r.status === 4 ? "Late" : "Unknown",
    ]);

  } else if (activeTab === "Salary") {
    title = "Salary";
    columns = ["Name", "Email", "Department", "Salary", "Effective Date"];
    rows = salariesList.map(r => [
      `${r.firstName} ${r.lastName}`,
      r.email,
      r.departmentName ||
        departmentsforSalary.find(d => d.id === r.departmentId)?.departmentName ||
        "—",
      r.salary,
      new Date(r.effectiveDate).toLocaleDateString(),
    ]);
  }

  if (rows.length === 0) {
    alert(`⚠️ No data to export for ${title}`);
    return;
  }

  doc.setFontSize(14);
  doc.text(title, 14, 15);
  autoTable(doc, {
    startY: 20,
    head: [columns],
    body: rows,
    styles: { fontSize: 9 },
  });
  doc.save(`${title}.pdf`);
};


  // Submit handler for Attendance filter
  const handleSubmitAttendance = (e) => {
    e.preventDefault();
    fetchAttendance(fromDate, ToDate, department);
  };

  // Submit handler for Salary filter
  const handleSubmitSalary = (e) => {
    e.preventDefault();
    fetchSalary(salaryFromDate, salaryToDate, department);
  };

  // ---------------- RENDER ----------------
  return (
    <div className={`main-content ${showIconsOnly ? "icons-only" : ""}`}>
      {/* Header Bar */}
      <div className="header-bar">
        <div className="header-left">
          <h1 className="report-title">Reports & Analytics</h1>
          <p className="subtitle">Comprehensive insights into employees, attendance, and salary</p>
        </div>

        <div className="header-right">
          <button className="export-btn" onClick={handleExportPDF}>📄 Export PDF</button>
          <button className="export-btn" onClick={handleExportExcel}>📊 Export Excel</button>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="report-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ---- TAB CONTENT ---- */}
      <div className="tab-content">
        {/* Employee Directory */}
        {activeTab === "Employee Directory" && (
          <div className="employee-table-container">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Emp ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {empdirectory.map((emp) => (
                  <tr key={emp.id || emp.Emp_Id}>
                    <td>{emp.id || emp.Emp_Id}</td>
                    <td>{(emp.firstName || emp.FirstName) + " " + (emp.lastName || emp.LastName)}</td>
                    <td>{emp.email || emp.Email}</td>
                    <td>{emp.departmentName || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Attendance */}
        {activeTab === "Attendance" && (
          <>
            <form onSubmit={handleSubmitAttendance}>
              <div className="attend-fields">
                <div className="field-group">
                  <label>From</label>
                  <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                </div>
                <div className="field-group">
                  <label>To</label>
                  <input type="date" value={ToDate} onChange={(e) => setToDate(e.target.value)} />
                </div>
                <div className="field-group">
              <label>Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option value="">Select Department</option>
                {departmentsforAttendance.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.departmentName}
                  </option>
                ))}
              </select>
            </div>

                <button className="apply-btn">Apply</button>
              </div>
            </form>

            {attendanceList && attendanceList.length > 0 ? (
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Check-In</th>
                    <th>Check-Out</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceList.map((record) => (
                    <tr key={record.attendanceId}>
                      <td>{`${record.firstName} ${record.lastName}`}</td>
                      <td>{record.email}</td>
                      <td>{record.departmentName}</td>
                      <td>{record.attendanceDate}</td>
                      <td>{record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString() : "-"}</td>
                      <td>{record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString() : "-"}</td>
                      <td>
                        {record.status === 1
                          ? "Present"
                          : record.status === 2
                          ? "Absent"
                          : record.status === 3
                          ? "Leave"
                          : record.status === 4
                          ? "Late"
                          : "Unknown"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No attendance records to display.</p>
            )}
          </>
        )}

        {/* Salary */}
        {activeTab === "Salary" && (
          <>
            <form onSubmit={handleSubmitSalary}>
              <div className="attend-fields">
                <div className="field-group">
                  <label>From</label>
                  <input type="date" value={salaryFromDate} onChange={(e) => setSalaryFromDate(e.target.value)} />
                </div>
                <div className="field-group">
                  <label>To</label>
                  <input type="date" value={salaryToDate} onChange={(e) => setSalarytoDate(e.target.value)} />
                </div>
                <div className="field-group">
                    <label>Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    >
                      <option value="">Select Department</option>
                      {departmentsforSalary.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.departmentName}
                        </option>
                      ))}
                    </select>
                  </div>

                <button className="apply-btn">Apply</button>
              </div>
            </form>

            {salariesList && salariesList.length > 0 ? (
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Salary</th>
                    <th>Effective Date</th>
                  </tr>
                </thead>
                <tbody>
                  {salariesList.map((record) => (
                    <tr key={`${record.employeeId}-${record.effectiveDate}`}>
                      <td>{`${record.firstName} ${record.lastName}`}</td>
                      <td>{record.email}</td>
                      <td>{record.departmentName}</td>
                      <td>{record.salary.toLocaleString("en-US", { style: "currency", currency: "USD" })}</td>
                      <td>{new Date(record.effectiveDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No salary records to display.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Reports;
