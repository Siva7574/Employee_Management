import React, { useState } from "react";
import "./Attendence.css";

const mockAttendance = [
  { date: 1, status: "P" },
  { date: 2, status: "P" },
  { date: 3, status: "A" },
  { date: 4, status: "P" },
  { date: 5, status: "L" },
  { date: 6, status: "P" },
  { date: 7, status: "Late" },
];

function Attendance({ showIconsOnly }) {
  const [month, setMonth] = useState("September 2026");

  const stats = {
    present: mockAttendance.filter(a => a.status === "P").length,
    absent: mockAttendance.filter(a => a.status === "A").length,
    leave: mockAttendance.filter(a => a.status === "L").length,
    late: mockAttendance.filter(a => a.status === "Late").length,
  };

  return (
    <div className={`main-content ${showIconsOnly ? "icons-only" : ""}`}>
      {/* HEADER */}
      <div className="page-header">
        <h2>Attendance Management</h2>
        <select
          className="month-select"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          <option>September 2026</option>
          <option>August 2026</option>
          <option>July 2026</option>
        </select>
      </div>

      {/* STATS */}
      <div className="attendance-stats">
        <StatCard label="Present Days" value={stats.present} color="green" />
        <StatCard label="Absent Days" value={stats.absent} color="red" />
        <StatCard label="Leave Days" value={stats.leave} color="orange" />
        <StatCard label="Late Marks" value={stats.late} color="blue" />
      </div>

      {/* CALENDAR VIEW */}
      <div className="attendance-calendar">
        {Array.from({ length: 30 }).map((_, i) => {
          const record = mockAttendance.find(a => a.date === i + 1);
          return (
            <div key={i} className={`day-box ${record?.status || ""}`}>
              <span className="day-number">{i + 1}</span>
              <span className="day-status">
                {record ? record.status : "-"}
              </span>
            </div>
          );
        })}
      </div>

      {/* LEGEND */}
      <div className="attendance-legend">
        <span className="legend P">P - Present</span>
        <span className="legend A">A - Absent</span>
        <span className="legend L">L - Leave</span>
        <span className="legend Late">Late</span>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <h4>{value}</h4>
      <p>{label}</p>
    </div>
  );
}

export default Attendance;
