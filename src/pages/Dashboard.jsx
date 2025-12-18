import { useMemo } from 'react'
import { useErrands } from '../context/ErrandContext'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '../config/firebase'
import './Dashboard.css'

function Dashboard() {
  const { errands } = useErrands()

  // Calculate stats from errands
  const stats = useMemo(() => {
    const totalErrands = errands.length
    const completedErrands = errands.filter((e) => e.status === 'completed').length
    const activeDoers = new Set(errands.filter((e) => e.assignedDoer).map((e) => e.assignedDoer.id)).size
    
    // Calculate service fees from completed errands only
    const serviceFeePerErrand = 20
    const totalServiceFees = completedErrands * serviceFeePerErrand

    return {
      totalErrands,
      completedErrands,
      activeDoers,
      totalServiceFees,
    }
  }, [errands])

  // Prepare chart data - only show completed errands
  const chartData = useMemo(() => {
    const completed = errands.filter((e) => e.status === 'completed')
    
    // Group by date
    const grouped = {}
    completed.forEach((errand) => {
      const date = new Date(errand.completedAt || errand.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
      if (!grouped[date]) {
        grouped[date] = { posted: 0, completed: 0, fees: 0 }
      }
      grouped[date].completed += 1
      grouped[date].fees += 20 // Service fee per completed errand
    })

    // Also count posted errands by date
    errands.forEach((errand) => {
      const date = new Date(errand.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
      if (!grouped[date]) {
        grouped[date] = { posted: 0, completed: 0, fees: 0 }
      }
      grouped[date].posted += 1
    })

    // Sort by date and get last 7 days
    const sorted = Object.entries(grouped)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .slice(-7)

    return sorted.map(([date, data]) => ({
      date,
      posted: data.posted,
      completed: data.completed,
      fees: data.fees,
    }))
  }, [errands])

  // Get max value for scaling
  const maxValue = useMemo(() => {
    const values = chartData.flatMap((d) => [d.posted, d.completed, d.fees])
    return Math.max(...values, 1)
  }, [chartData])

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of errands, completions, and service fee revenue</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-label">Total Posted Errands</div>
          <div className="stat-value">{stats.totalErrands}</div>
          <div className="stat-change purple">All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed Errands</div>
          <div className="stat-value">{stats.completedErrands}</div>
          <div className="stat-change green">
            {stats.totalErrands > 0
              ? `${Math.round((stats.completedErrands / stats.totalErrands) * 100)}% completion rate`
              : '0%'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Doers</div>
          <div className="stat-value">{stats.activeDoers}</div>
          <div className="stat-change blue">Currently assigned</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Service Fee Revenue</div>
          <div className="stat-value">KSh {stats.totalServiceFees.toLocaleString()}</div>
          <div className="stat-change orange">
            {stats.completedErrands} × KSh 20
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-chart">
          <h2>Errand Analytics (Last 7 Days)</h2>
          <p className="chart-subtitle">Only completed errands generate service fees</p>
          <div className="chart-container">
            {chartData.length === 0 ? (
              <div className="chart-empty">
                <p>No completed errands yet</p>
                <small>Complete tasks to see analytics</small>
              </div>
            ) : (
              <div className="chart-bars">
                {chartData.map((data, index) => (
                  <div key={index} className="chart-bar-group">
                    <div className="chart-bar-label">{data.date}</div>
                    <div className="chart-bars-container">
                      <div
                        className="chart-bar posted"
                        style={{
                          height: `${(data.posted / maxValue) * 100}%`,
                        }}
                        title={`Posted: ${data.posted}`}
                      >
                        <span className="bar-value">{data.posted}</span>
                      </div>
                      <div
                        className="chart-bar completed"
                        style={{
                          height: `${(data.completed / maxValue) * 100}%`,
                        }}
                        title={`Completed: ${data.completed}`}
                      >
                        <span className="bar-value">{data.completed}</span>
                      </div>
                      <div
                        className="chart-bar fees"
                        style={{
                          height: `${(data.fees / maxValue) * 100}%`,
                        }}
                        title={`Service Fees: KSh ${data.fees}`}
                      >
                        <span className="bar-value">KSh {data.fees}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-color posted"></span>
                <span>Posted Errands</span>
              </div>
              <div className="legend-item">
                <span className="legend-color completed"></span>
                <span>Completed Errands</span>
              </div>
              <div className="legend-item">
                <span className="legend-color fees"></span>
                <span>Service Fees (KSh)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-recent">
          <h2>Recent Completed Errands</h2>
          <div className="activity-list">
            {errands
              .filter((e) => e.status === 'completed')
              .sort((a, b) => (b.completedAt || b.createdAt) - (a.completedAt || a.createdAt))
              .slice(0, 5)
              .map((errand) => (
                <div key={errand.id} className="activity-item">
                  <div className="activity-icon">✅</div>
                  <div className="activity-content">
                    <p>{errand.title}</p>
                    <span>
                      Completed {new Date(errand.completedAt || errand.createdAt).toLocaleDateString()} • Service Fee: KSh 20
                    </span>
                  </div>
                </div>
              ))}
            {errands.filter((e) => e.status === 'completed').length === 0 && (
              <div className="activity-empty">
                <p>No completed errands yet</p>
                <small>Tasks must be marked as complete to appear here</small>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
