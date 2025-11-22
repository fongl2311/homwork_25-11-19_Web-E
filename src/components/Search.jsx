import { useState } from 'react'

export default function Search({onChangeValue}) {
  const [searchValue, setSearchValue] = useState('')

  const handleChange = (e) => {
    const value = e.target.value
    setSearchValue(value)
    onChangeValue(value)
  }

  const clearSearch = () => {
    setSearchValue('')
    onChangeValue('')
  }

  return (
    <div className="search">
        <input 
            type="text" 
            placeholder="Tìm kiếm theo tên hoặc username..."
            value={searchValue}
            onChange={handleChange}
        />
        {searchValue && (
          <button className="clear-btn" onClick={clearSearch}>
            ✕
          </button>
        )}
    </div>
  )
};
