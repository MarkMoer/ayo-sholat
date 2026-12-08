import { ThemeProvider } from "./hooks/useTheme";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Home } from "./Home";

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <Home />
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
