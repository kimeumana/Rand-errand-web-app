import { useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import './Layout.css'

function Layout({ children }) {
  return (
    <div className="layout">
      <Sidebar />
      <div className="layout-main">
        <TopBar />
        <div className="layout-content">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Layout

