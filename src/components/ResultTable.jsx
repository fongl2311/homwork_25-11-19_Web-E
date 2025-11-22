import { useState, useEffect, useMemo, use } from 'react'
import axios from 'axios'

export default function ResultTable({ keyword = '', refreshTrigger, onDataChange, newUser }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [usersPerPage] = useState(5)

  // Load users from API
  const loadUsers = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await axios.get('https://jsonplaceholder.typicode.com/users')
      setUsers(response.data)
    } catch (err) {
      setError('Không thể tải dữ liệu: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [refreshTrigger])

  // Add new user when prop changes
  useEffect(() => {
    if (newUser) {
      setUsers(prev => [newUser , ...prev])
    }
  }, [newUser])

  // Filter users based on keyword
  const filteredUsers = useMemo(() => {
    if (!keyword.trim()) return users
    const kw = keyword.toLowerCase()
    return users.filter(u => 
      u.name?.toLowerCase().includes(kw) || 
      u.username?.toLowerCase().includes(kw) ||
      u.email?.toLowerCase().includes(kw)
    )
  }, [users, keyword])

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage)
  const startIndex = (currentPage - 1) * usersPerPage
  const endIndex = startIndex + usersPerPage
  const currentUsers = filteredUsers.slice(startIndex, endIndex)

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [keyword])

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return
    
    try {
      await axios.delete(`https://jsonplaceholder.typicode.com/users/${id}`)
      setUsers(prev => prev.filter(u => u.id !== id))
      alert('Xóa người dùng thành công!')
    } catch (err) {
      alert('Có lỗi xảy ra khi xóa: ' + (err.response?.data?.message || err.message))
    }
  }

  const handleEdit = (user) => {
    setEditing({
      ...user,
      address: { ...user.address }
    })
    setEditError('')
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    if (['street', 'suite', 'city', 'zipcode'].includes(name)) {
      setEditing(prev => ({
        ...prev,
        address: { ...prev.address, [name]: value }
      }))
    } else {
      setEditing(prev => ({ ...prev, [name]: value }))
    }
  }

  const validateEditForm = () => {
    if (!editing.name.trim()) {
      setEditError('Tên không được để trống')
      return false
    }
    if (!editing.username.trim()) {
      setEditError('Username không được để trống')
      return false
    }
    if (!editing.email.trim()) {
      setEditError('Email không được để trống')
      return false
    }
    if (!/\S+@\S+\.\S+/.test(editing.email)) {
      setEditError('Email không hợp lệ')
      return false
    }
    return true
  }

  const handleSave = async () => {
    if (!validateEditForm()) return
    
    setEditLoading(true)
    setEditError('')
    
    try {
      const response = await axios.put(
        `https://jsonplaceholder.typicode.com/users/${editing.id}`,
        editing
      )
      
      setUsers(prev => prev.map(u => u.id === editing.id ? editing : u))
      setEditing(null)
      alert('Cập nhật người dùng thành công!')
    } catch (err) {
      setEditError('Có lỗi xảy ra khi cập nhật: ' + (err.response?.data?.message || err.message))
    } finally {
      setEditLoading(false)
    }
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">{error}</p>
        <button className="btn btn-primary" onClick={loadUsers}>
          Thử lại
        </button>
      </div>
    )
  }

  return (
    <div className="result-table"> 
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên</th>
              <th>Username</th>
              <th>Email</th>
              <th>Điện thoại</th>
              <th>Thành phố</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">
                  {keyword ? 'Không tìm thấy kết quả phù hợp' : 'Không có dữ liệu'}
                </td>
              </tr>
            ) : (
              currentUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>{user.address?.city || '-'}</td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleEdit(user)}
                      >
                        Sửa
                      </button>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(user.id)}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="btn btn-sm"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            ← Trước
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`btn btn-sm ${currentPage === page ? 'active' : ''}`}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          ))}
          
          <button 
            className="btn btn-sm"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Sau →
          </button>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Chỉnh sửa người dùng</h3>
              <button className="close-btn" onClick={() => setEditing(null)}>✕</button>
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
              {editError && <div className="error-message">{editError}</div>}
              
              <div className="form-group">
                <label>Tên *</label>
                <input
                  type="text"
                  name="name"
                  value={editing.name}
                  onChange={handleEditChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  name="username"
                  value={editing.username}
                  onChange={handleEditChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={editing.email}
                  onChange={handleEditChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Điện thoại</label>
                <input
                  type="text"
                  name="phone"
                  value={editing.phone || ''}
                  onChange={handleEditChange}
                />
              </div>
              
              <div className="form-group">
                <label>Website</label>
                <input
                  type="text"
                  name="website"
                  value={editing.website || ''}
                  onChange={handleEditChange}
                />
              </div>
              
              <div className="address-section">
                <h4>Địa chỉ</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Đường</label>
                    <input
                      type="text"
                      name="street"
                      value={editing.address?.street || ''}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phòng/Số</label>
                    <input
                      type="text"
                      name="suite"
                      value={editing.address?.suite || ''}
                      onChange={handleEditChange}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Thành phố</label>
                    <input
                      type="text"
                      name="city"
                      value={editing.address?.city || ''}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Mã bưu điện</label>
                    <input
                      type="text"
                      name="zipcode"
                      value={editing.address?.zipcode || ''}
                      onChange={handleEditChange}
                    />
                  </div>
                </div>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={editLoading}
                >
                  {editLoading ? 'Đang cập nhật...' : 'Cập nhật'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setEditing(null)}
                  disabled={editLoading}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}