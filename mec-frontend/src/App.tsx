function App() {
  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <a className="navbar-brand" href="#">Mecânica</a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav">
              <li className="nav-item">
                <a className="nav-link active" aria-current="page" href="#">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Clientes</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Veículos</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Ordens de Serviço</a>
              </li>
            </ul>
          </div>
        </div>
      </nav>
      <main className="container mt-4">
        <div className="p-5 mb-4 bg-light rounded-3">
          <div className="container-fluid py-5">
            <h1 className="display-5 fw-bold">Bem-vindo ao Sistema da Mecânica</h1>
            <p className="col-md-8 fs-4">Este é o ponto de partida para o seu novo sistema de gerenciamento. Use a barra de navegação para acessar as diferentes seções.</p>
          </div>
        </div>
      </main>
    </>
  )
}

export default App