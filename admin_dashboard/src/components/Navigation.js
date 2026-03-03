import React from 'react';
import { Link } from 'react-router-dom';

function Navigation() {
  return (
    <nav>
      <ul>
        <li><Link to="/dashboard">📊 Dashboard</Link></li>
        <li><Link to="/buses">🚍 Buses</Link></li>
        <li><Link to="/logs">📝 Logs</Link></li>
      </ul>
    </nav>
  );
}

export default Navigation;
