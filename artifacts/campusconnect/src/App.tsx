import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter, Redirect } from 'wouter';
import { Toaster } from 'sonner';

import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Notices from './pages/Notices';
import Forum from './pages/Forum';
import ForumThread from './pages/ForumThread';
import Resources from './pages/Resources';
import Portfolio from './pages/Portfolio';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

// A simple redirect to /dashboard if logged in, otherwise to /login
// Handled by logic inside ProtectedRoute or just root redirect
function Root() {
  return <Redirect to="/dashboard" />;
}

function ProtectedLayout({ component: Component }: { component: React.ComponentType<any> }) {
  return (
    <Layout>
      <ProtectedRoute component={Component} />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      <Route path="/">
        <Root />
      </Route>

      <Route path="/dashboard">
        <ProtectedLayout component={Dashboard} />
      </Route>
      <Route path="/notices">
        <ProtectedLayout component={Notices} />
      </Route>
      <Route path="/forum">
        <ProtectedLayout component={Forum} />
      </Route>
      <Route path="/forum/:id">
        <ProtectedLayout component={ForumThread} />
      </Route>
      <Route path="/resources">
        <ProtectedLayout component={Resources} />
      </Route>
      <Route path="/portfolio">
        <ProtectedLayout component={Portfolio} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster theme="dark" richColors position="top-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
