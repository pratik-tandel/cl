import { useStore } from './store';
import UploadPage from './pages/UploadPage';
import WorkspacePage from './pages/WorkspacePage';

export default function App() {
  const view = useStore((s) => s.view);
  return view === 'upload' ? <UploadPage /> : <WorkspacePage />;
}
