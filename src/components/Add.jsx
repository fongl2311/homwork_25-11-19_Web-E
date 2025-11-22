import { useState } from 'react'
import axios from 'axios'

export default function Add({ onUserAdded }) {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [user, setUser] = useState({
        name: '',
        username: '',
        email: '',
        address: {
            street: '',
            suite: '',
            city: '',
            zipcode: ''
        },
        phone: '',
        website: ''
    })
     
    const resetForm = () => {
        setUser({
            name: '',
            username: '',
            email: '',
            address: {
                street: '',
                suite: '',
                city: '',
                zipcode: ''
            },
            phone: '',
            website: ''
        })
        setError('')
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        if (['street', 'suite', 'city', 'zipcode'].includes(name)) {
            setUser(prev => ({
                ...prev,
                address: { ...prev.address, [name]: value }
            }))
        } else {
            setUser(prev => ({ ...prev, [name]: value }))
        }
    }

    const validateForm = () => {
        if (!user.name.trim()) {
            setError('Tên không được để trống')
            return false
        }
        if (!user.username.trim()) {
            setError('Username không được để trống')
            return false
        }
        if (!user.email.trim()) {
            setError('Email không được để trống')
            return false
        }
        if (!/\S+@\S+\.\S+/.test(user.email)) {
            setError('Email không hợp lệ')
            return false
        }
        return true
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        if (!validateForm()) return
        
        setLoading(true)
        setError('')
        
        try {
            const response = await axios.post('https://jsonplaceholder.typicode.com/users', user)
            console.log('User created:', response.data)
            
            // Reset form and close modal
            resetForm()
            setIsOpen(false)
            
            // Notify parent component
            onUserAdded(response.data)
            
            alert('Thêm người dùng thành công!')
        } catch (err) {
            setError('Có lỗi xảy ra khi thêm người dùng: ' + (err.response?.data?.message || err.message))
        } finally {
            setLoading(false)
        }
    }

    const handleClose = () => {
        setIsOpen(false)
        resetForm()
    }

    return (
        <div className="add-user">
            <button 
                className="btn btn-primary" 
                onClick={() => setIsOpen(true)}
            >
                + Thêm người dùng
            </button>
            
            {isOpen && (
                <div className="modal-overlay" onClick={handleClose}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Thêm người dùng mới</h3>
                            <button className="close-btn" onClick={handleClose}>✕</button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            {error && <div className="error-message">{error}</div>}
                            
                            <div className="form-group">
                                <label>Tên *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={user.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>Username *</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={user.username}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={user.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>Số điện thoại</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={user.phone}
                                    onChange={handleChange}
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>Website</label>
                                <input
                                    type="text"
                                    name="website"
                                    value={user.website}
                                    onChange={handleChange}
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
                                            value={user.address.street}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Phòng/Số</label>
                                        <input
                                            type="text"
                                            name="suite"
                                            value={user.address.suite}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Thành phố</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={user.address.city}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Mã bưu điện</label>
                                        <input
                                            type="text"
                                            name="zipcode"
                                            value={user.address.zipcode}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="modal-actions">
                                <button 
                                    type="submit" 
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Đang thêm...' : 'Thêm người dùng'}
                                </button>
                                <button 
                                    type="button" 
                                    className="btn btn-secondary"
                                    onClick={handleClose}
                                    disabled={loading}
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