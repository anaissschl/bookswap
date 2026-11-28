import { Button } from 'react-bootstrap'

function App() {
  return (
    <main className="container py-5">
      <h1>📚 BookSwap</h1>
      <p>Page de test du thème BookSwap.</p>
      <div className="d-flex gap-2">
        <Button variant="warning">Bouton warning</Button>
        <Button variant="primary">Bouton primary</Button>
      </div>
    </main>
  )
}

export default App
