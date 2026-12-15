import React, { useState } from 'react';
import { AuthScreen } from './components/auth/AuthScreen';
import { AdminShell } from './components/layout/AdminShell';
import { AlertsView } from './components/views/AlertsView';
import { CategoriesView } from './components/views/CategoriesView';
import { MovementsView } from './components/views/MovementsView';
import { OverviewView } from './components/views/OverviewView';
import { ProductsView } from './components/views/ProductsView';
import { SettingsView } from './components/views/SettingsView';
import { SuppliersView } from './components/views/SuppliersView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { InventoryProvider } from './context/InventoryContext';
import { ThemeProvider } from './context/ThemeContext';
import { NavSection } from './types/inventory';

const AuthenticatedDashboard: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [globalSearch, setGlobalSearch] = useState('');

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <InventoryProvider>
      <AdminShell
        activeSection={activeSection}
        onNavigate={setActiveSection}
        globalSearch={globalSearch}
        onGlobalSearchChange={(val) => {
          setGlobalSearch(val);
          if (val.trim() && activeSection !== 'products') {
            setActiveSection('products');
          }
        }}
      >
        {activeSection === 'overview' && <OverviewView onNavigate={setActiveSection} />}
        {activeSection === 'products' && (
          <ProductsView
            globalSearch={globalSearch}
            onGlobalSearchChange={setGlobalSearch}
          />
        )}
        {activeSection === 'alerts' && <AlertsView />}
        {activeSection === 'movements' && <MovementsView />}
        {activeSection === 'categories' && <CategoriesView />}
        {activeSection === 'suppliers' && <SuppliersView />}
        {activeSection === 'settings' && <SettingsView />}
      </AdminShell>
    </InventoryProvider>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AuthenticatedDashboard />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
