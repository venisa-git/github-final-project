import { NavigationProvider } from './context/NavigationContext';
import HomePage from './pages/HomePage';

export default function App() {
  return (
    <NavigationProvider>
      <HomePage />
    </NavigationProvider>
  );
}
