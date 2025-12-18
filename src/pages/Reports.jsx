import './Reports.css'

function Reports() {
  return (
    <div className="reports-page">
      <div className="page-header">
        <h1>Reports & Analytics</h1>
        <div className="report-actions">
          <button className="export-btn">Export PDF</button>
          <button className="export-btn">Export CSV</button>
        </div>
      </div>

      <div className="reports-grid">
        <div className="report-card large">
          <h2>Errand Completion Trends</h2>
          <div className="chart-placeholder">
            <p>📊</p>
            <p>Monthly completion rate visualization</p>
          </div>
        </div>

        <div className="report-card">
          <h3>Top Performing Doers</h3>
          <div className="top-list">
            {[
              { name: 'Sarah Johnson', value: '127 errands', rating: '4.8' },
              { name: 'Mike Chen', value: '98 errands', rating: '4.9' },
              { name: 'Emma Wilson', value: '156 errands', rating: '4.7' },
            ].map((item, index) => (
              <div key={index} className="top-item">
                <div className="top-rank">{index + 1}</div>
                <div className="top-info">
                  <div className="top-name">{item.name}</div>
                  <div className="top-details">{item.value} • ⭐ {item.rating}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="report-card">
          <h3>Revenue Summary</h3>
          <div className="revenue-stats">
            <div className="revenue-item">
              <span className="revenue-label">This Month</span>
              <span className="revenue-value">KSh 1,650,000</span>
            </div>
            <div className="revenue-item">
              <span className="revenue-label">Last Month</span>
              <span className="revenue-value">KSh 1,360,000</span>
            </div>
            <div className="revenue-item">
              <span className="revenue-label">Growth</span>
              <span className="revenue-value positive">+21.7%</span>
            </div>
          </div>
        </div>

        <div className="report-card">
          <h3>Status Distribution</h3>
          <div className="status-distribution">
            {[
              { label: 'Open', value: 24, color: 'purple' },
              { label: 'In Progress', value: 18, color: 'yellow' },
              { label: 'Completed', value: 142, color: 'green' },
            ].map((item, index) => (
              <div key={index} className="distribution-item">
                <div className="distribution-header">
                  <span className="distribution-label">{item.label}</span>
                  <span className="distribution-value">{item.value}</span>
                </div>
                <div className="distribution-bar">
                  <div 
                    className={`distribution-fill ${item.color}`}
                    style={{ width: `${(item.value / 184) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reports

