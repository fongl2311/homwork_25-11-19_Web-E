import { useState } from 'react'
import './app.css'
import Search from './components/Search.jsx'
import Add from './components/Add.jsx'
import ResultTable from './components/ResultTable.jsx'
  
export default function App() {
  const [kw, setKw] = useState('')
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [newUser, setNewUser] = useState(null)

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const handleUserAdded = (user) => {
    setNewUser(user)
    // handleRefresh()
  }

  return (
    <div className="app-container">
      <h1>Quản lý người dùng</h1>
      <div className="controls">
        <Search onChangeValue={setKw} />
        <Add onUserAdded={handleUserAdded} />
      </div>
      <ResultTable keyword={kw} refreshTrigger={refreshTrigger} onDataChange={handleRefresh} newUser={newUser}/>
    </div>
  )
}

