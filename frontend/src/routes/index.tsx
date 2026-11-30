import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { AuthLayout } from '../layouts/AuthLayout';

// Auth pages
import { LoginPage } from '../modules/auth/pages/LoginPage';
import { RegisterPage } from '../modules/auth/pages/RegisterPage';

// Dashboard
import { DashboardPage } from '../pages/DashboardPage';

// Customer pages
import { CustomersListPage } from '../modules/customers/pages/CustomersListPage';
import { CustomerDetailPage } from '../modules/customers/pages/CustomerDetailPage';
import { CustomerCreatePage } from '../modules/customers/pages/CustomerCreatePage';

// Product pages
import { ProductsListPage } from '../modules/products/pages/ProductsListPage';
import { ProductDetailPage } from '../modules/products/pages/ProductDetailPage';
import { ProductCreatePage } from '../modules/products/pages/ProductCreatePage';

// Measurement pages
import { MeasurementsListPage } from '../modules/measurements/pages/MeasurementsListPage';
import { MeasurementDetailPage } from '../modules/measurements/pages/MeasurementDetailPage';
import { MeasurementCreatePage } from '../modules/measurements/pages/MeasurementCreatePage';

// Quotation pages
import { QuotationsListPage } from '../modules/quotations/pages/QuotationsListPage';
import { QuotationDetailPage } from '../modules/quotations/pages/QuotationDetailPage';
import { QuotationCreatePage } from '../modules/quotations/pages/QuotationCreatePage';

// Order pages
import { OrdersListPage } from '../modules/orders/pages/OrdersListPage';
import { OrderDetailPage } from '../modules/orders/pages/OrderDetailPage';
import { OrderCreatePage } from '../modules/orders/pages/OrderCreatePage';

// Inventory pages
import { InventoryListPage } from '../modules/inventory/pages/InventoryListPage';
import { InventoryDetailPage } from '../modules/inventory/pages/InventoryDetailPage';

// Production pages
import { ProductionListPage } from '../modules/production/pages/ProductionListPage';
import { ProductionDetailPage } from '../modules/production/pages/ProductionDetailPage';

// Installation pages
import { InstallationsListPage } from '../modules/installations/pages/InstallationsListPage';
import { InstallationDetailPage } from '../modules/installations/pages/InstallationDetailPage';

// Finance pages
import { InvoicesListPage } from '../modules/finance/pages/InvoicesListPage';
import { InvoiceDetailPage } from '../modules/finance/pages/InvoiceDetailPage';
import { PaymentsListPage } from '../modules/finance/pages/PaymentsListPage';

// Reports pages
import { ReportsPage } from '../modules/reports/pages/ReportsPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = !!localStorage.getItem('token');
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      
      // Customers
      { path: 'customers', element: <CustomersListPage /> },
      { path: 'customers/new', element: <CustomerCreatePage /> },
      { path: 'customers/:id', element: <CustomerDetailPage /> },
      
      // Products
      { path: 'products', element: <ProductsListPage /> },
      { path: 'products/new', element: <ProductCreatePage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      
      // Measurements
      { path: 'measurements', element: <MeasurementsListPage /> },
      { path: 'measurements/new', element: <MeasurementCreatePage /> },
      { path: 'measurements/:id', element: <MeasurementDetailPage /> },
      
      // Quotations
      { path: 'quotations', element: <QuotationsListPage /> },
      { path: 'quotations/new', element: <QuotationCreatePage /> },
      { path: 'quotations/:id', element: <QuotationDetailPage /> },
      
      // Orders
      { path: 'orders', element: <OrdersListPage /> },
      { path: 'orders/new', element: <OrderCreatePage /> },
      { path: 'orders/:id', element: <OrderDetailPage /> },
      
      // Inventory
      { path: 'inventory', element: <InventoryListPage /> },
      { path: 'inventory/:id', element: <InventoryDetailPage /> },
      
      // Production
      { path: 'production', element: <ProductionListPage /> },
      { path: 'production/:id', element: <ProductionDetailPage /> },
      
      // Installations
      { path: 'installations', element: <InstallationsListPage /> },
      { path: 'installations/:id', element: <InstallationDetailPage /> },
      
      // Finance
      { path: 'invoices', element: <InvoicesListPage /> },
      { path: 'invoices/:id', element: <InvoiceDetailPage /> },
      { path: 'payments', element: <PaymentsListPage /> },
      
      // Reports
      { path: 'reports', element: <ReportsPage /> },
    ],
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
    ],
  },
]);
