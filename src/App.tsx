import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import EditDocument from './pages/EditDocument';
import FillDocument from './pages/FillDocument';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/edit/:id" element={<EditDocument />} />
        <Route path="/fill/:id" element={<FillDocument />} />
      </Routes>
    </Router>
  );
}

export default App;
