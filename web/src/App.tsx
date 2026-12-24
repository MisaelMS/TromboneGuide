import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './layout/AppLayout';
import HomePage from './pages/HomePage';
import KeyFinderPage from './pages/KeyFinderPage';
import TrainingPage from './pages/TrainingPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tom" element={<KeyFinderPage />} />
        <Route path="treino" element={<TrainingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
