import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">
          Evidence Analyzer
        </Link>

        <span className="navbar-text text-white">
          AI-Powered Digital Forensics
        </span>
            <div className="navbar-nav ms-auto">
            <Link className="nav-link" to="/">Dashboard</Link>
            <Link className="nav-link" to="/upload">Upload Evidence</Link>
        </div>
        <Link className="nav-link" to="/evidence">Evidence List</Link>
      </div>
    </nav>
  )
}

export default Navbar