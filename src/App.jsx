import { useState } from 'react'
import './App.css'

function App() {
  const [friends, setFriends] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [sorteoResult, setSorteoResult] = useState(null)
  const [assignments, setAssignments] = useState([])

  const addFriend = () => {
    if (inputValue.trim() === '') {
      Swal.fire({ icon: 'error', title: 'Por favor ingresa un nombre' })
      return
    }
    if (friends.includes(inputValue.trim())) {
      Swal.fire({ icon: 'warning', title: 'Este amigo ya está en la lista' })
      return
    }
    setFriends([...friends, inputValue.trim()])
    setInputValue('')
    try {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Amigo agregado',
        showConfirmButton: false,
        timer: 1500
      })
    } catch (e) {
      // Swal may not be available in some environments; ignore
    }
  }

  const removeFriend = (name) => {
    // kept for backward compatibility
    setFriends(friends.filter(f => f !== name))
    setSorteoResult(null)
    setAssignments([])
  }

  const confirmRemove = async (name) => {
    try {
      const result = await Swal.fire({
        title: `Eliminar ${name}?`,
        text: 'Esta acción eliminará al amigo de la lista.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      })

      if (result.isConfirmed) {
        removeFriend(name)
        Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Amigo eliminado', showConfirmButton: false, timer: 1500 })
      }
    } catch (e) {
      // ignore
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addFriend()
    }
  }

  const shuffleArray = (array) => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const performSorteo = () => {
    if (friends.length < 2) {
      Swal.fire({ icon: 'info', title: 'Necesitas al menos 2 amigos para hacer el sorteo' })
      return
    }

    let shuffled = shuffleArray(friends)
    
    while (shuffled.some((friend, index) => friend === friends[index])) {
      shuffled = shuffleArray(friends)
    }

    const result = friends.map((friend, index) => ({
      from: friend,
      to: shuffled[index]
    }))

    setAssignments(result)
    setSorteoResult(friends[0])
    try {
      Swal.fire({ title: 'Sorteo realizado', icon: 'success', timer: 1400, showConfirmButton: false })
    } catch (e) {}
  }

  const getCurrentAssignment = () => {
    return assignments.find(a => a.from === sorteoResult)?.to || null
  }

  const nextFriend = () => {
    const currentIndex = friends.indexOf(sorteoResult)
    if (currentIndex < friends.length - 1) {
      setSorteoResult(friends[currentIndex + 1])
    }
  }

  const prevFriend = () => {
    const currentIndex = friends.indexOf(sorteoResult)
    if (currentIndex > 0) {
      setSorteoResult(friends[currentIndex - 1])
    }
  }

  const resetSorteo = () => {
    setSorteoResult(null)
    setAssignments([])
    try {
      Swal.fire({ toast: true, position: 'top-end', icon: 'info', title: 'Listo para un nuevo sorteo', showConfirmButton: false, timer: 1400 })
    } catch (e) {}
  }

  return (
    <div className="container">
      <h1>Mi Amigo Secreto</h1>
      
      {!sorteoResult ? (
        <>
          <div className="input-group">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Nombre del amigo..."
            />
            <button onClick={addFriend}>Agregar</button>
          </div>

          <div className="friends-list">
            <h2>Amigos ({friends.length})</h2>
            {friends.length === 0 ? (
              <p>No hay amigos agregados</p>
            ) : (
              <>
                {friends.map((friend) => (
                  <div key={friend} className="friend-item">
                    <span>{friend}</span>
                    <button
                      className="delete-btn"
                      onClick={() => confirmRemove(friend)}
                    >
                      Eliminar
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>

          {friends.length >= 2 && (
            <button className="draw-btn" onClick={performSorteo}>
              Hacer Sorteo
            </button>
          )}
        </>
      ) : (
        <>
          <div className="result">
            <p><strong>{sorteoResult}</strong> le da regalo a:</p>
            <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#007bff' }}>
              {getCurrentAssignment()}
            </p>
          </div>

          <div className="input-group" style={{ marginTop: '20px' }}>
            <button
              onClick={prevFriend}
              disabled={friends.indexOf(sorteoResult) === 0}
              style={{ 
                opacity: friends.indexOf(sorteoResult) === 0 ? 0.5 : 1,
                cursor: friends.indexOf(sorteoResult) === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              ← Anterior
            </button>
            <button
              onClick={nextFriend}
              disabled={friends.indexOf(sorteoResult) === friends.length - 1}
              style={{ 
                opacity: friends.indexOf(sorteoResult) === friends.length - 1 ? 0.5 : 1,
                cursor: friends.indexOf(sorteoResult) === friends.length - 1 ? 'not-allowed' : 'pointer'
              }}
            >
              Siguiente →
            </button>
          </div>

          <button className="draw-btn" onClick={resetSorteo}>
            Nuevo Sorteo
          </button>
        </>
      )}
    </div>
  )
}

export default App
