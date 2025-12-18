import { useState } from 'react'
import ErrandList from '../components/ErrandList'
import ErrandDetails from '../components/ErrandDetails'
import ProfilePanel from '../components/ProfilePanel'
import './Errands.css'

function Errands() {
  const [selectedErrand, setSelectedErrand] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)

  const handleErrandSelect = (errand) => {
    setSelectedErrand(errand)
    if (errand.assignedDoer) {
      setSelectedUser(errand.assignedDoer)
    }
  }

  return (
    <div className="errands-page">
      <ErrandList 
        onErrandSelect={handleErrandSelect}
        selectedErrand={selectedErrand}
      />
      <ErrandDetails 
        errand={selectedErrand}
        onUserSelect={setSelectedUser}
      />
      <ProfilePanel user={selectedUser} />
    </div>
  )
}

export default Errands

