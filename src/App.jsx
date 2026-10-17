import { ThemeProvider } from "./hooks/useTheme";
import { Home } from "./Home";

const App = () => (
  <ThemeProvider>
    <Home />
  </ThemeProvider>
);

export default App;
