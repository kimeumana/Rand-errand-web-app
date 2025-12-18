import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getAuditLogs } from '../services/auditLogService'
import './AuditLog.css'

function AuditLog() {
  const { user } = useAuth()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, success, failed, suspicious

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    setLoading(true)
    try {
      const auditLogs = await getAuditLogs(100)
      setLogs(auditLogs)
    } catch (error) {
      console.error('Failed to load audit logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter((log) => {
    if (filter === 'all') return true
    if (filter === 'success') return log.success === true
    if (filter === 'failed') return log.success === false
    if (filter === 'suspicious') return log.riskScore >= 50
    return true
  })

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Unknown'
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const getRiskColor = (score) => {
    if (score >= 70) return 'high'
    if (score >= 50) return 'medium'
    if (score >= 20) return 'low'
    return 'none'
  }

  const getStatusBadge = (log) => {
    if (log.success) {
      return <span className="status-badge success">✓ Success</span>
    }
    return <span className="status-badge failed">✗ Failed</span>
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="audit-log-page">
        <div className="access-denied">
          <h2>Access Denied</h2>
          <p>Only administrators can view audit logs.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="audit-log-page">
      <div className="audit-log-header">
        <div>
          <h1>Security Audit Log</h1>
          <p>Monitor login attempts, security events, and suspicious activities</p>
        </div>
        <button className="refresh-btn" onClick={loadLogs} disabled={loading}>
          {loading ? 'Loading...' : '🔄 Refresh'}
        </button>
      </div>

      <div className="audit-log-filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({logs.length})
        </button>
        <button
          className={`filter-btn ${filter === 'success' ? 'active' : ''}`}
          onClick={() => setFilter('success')}
        >
          Successful ({logs.filter((l) => l.success).length})
        </button>
        <button
          className={`filter-btn ${filter === 'failed' ? 'active' : ''}`}
          onClick={() => setFilter('failed')}
        >
          Failed ({logs.filter((l) => !l.success).length})
        </button>
        <button
          className={`filter-btn ${filter === 'suspicious' ? 'active' : ''}`}
          onClick={() => setFilter('suspicious')}
        >
          Suspicious ({logs.filter((l) => l.riskScore >= 50).length})
        </button>
      </div>

      <div className="audit-log-table">
        <div className="table-header">
          <div className="col-timestamp">Timestamp</div>
          <div className="col-email">Email</div>
          <div className="col-device">Device</div>
          <div className="col-status">Status</div>
          <div className="col-risk">Risk Score</div>
          <div className="col-details">Details</div>
        </div>

        {loading ? (
          <div className="table-loading">
            <p>Loading audit logs...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="table-empty">
            <p>No audit logs found</p>
          </div>
        ) : (
          <div className="table-body">
            {filteredLogs.map((log) => (
              <div key={log.id || log.timestamp} className="table-row">
                <div className="col-timestamp">
                  {formatTimestamp(log.timestamp)}
                </div>
                <div className="col-email">{log.email || 'N/A'}</div>
                <div className="col-device">
                  <div className="device-info">
                    <span className="device-type">{log.deviceType || 'Unknown'}</span>
                    {log.platform && <small>{log.platform}</small>}
                  </div>
                </div>
                <div className="col-status">{getStatusBadge(log)}</div>
                <div className="col-risk">
                  <div className={`risk-score ${getRiskColor(log.riskScore || 0)}`}>
                    {log.riskScore || 0}
                  </div>
                </div>
                <div className="col-details">
                  {log.warning && (
                    <span className="warning-badge" title={log.warning}>
                      ⚠️ {log.warning}
                    </span>
                  )}
                  {log.ipAddress && <small>IP: {log.ipAddress}</small>}
                  {log.location && <small>📍 {log.location}</small>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AuditLog

