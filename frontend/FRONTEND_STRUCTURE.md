# Frontend Structure
This document explains the frontend architecture and folder organization.

## Technology Stack
- **Vite** 7.3.1 - Build tool and dev server
- **React** 18 - UI library
- **TypeScript** 5 - Type safety
- **React Router** 6 - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS (configured)

## Folder Structure

```
frontend/src/
├── features/              # Feature-based modules
│   ├── auth/
│   │   ├── components/   # Auth-specific components
│   │   ├── pages/        # Login, Register pages
│   │   ├── services/     # authService.ts
│   │   ├── types/        # Auth types and interfaces
│   │   ├── hooks/        # Custom hooks for auth
│   │   └── utils/        # Auth utility functions
│   ├── customers/
│   │   ├── pages/        # List, Detail, Create pages
│   │   ├── components/
│   │   ├── services/     # API calls for customers
│   │   ├── types/
│   │   ├── hooks/
│   │   └── utils/
│   ├── products/
│   ├── measurements/
│   ├── quotations/
│   ├── orders/
│   ├── inventory/
│   ├── production/
│   ├── installations/
│   ├── finance/          # Invoices, Payments
│   └── reports/
│
├── components/           # Shared components
│   ├── common/          # Button, Input, Modal, etc.
│   ├── layout/          # Header, Sidebar, Footer
│   └── forms/           # Shared form components
│
├── layouts/             # Layout wrapper components
│   ├── MainLayout.tsx   # Authenticated app layout
│   └── AuthLayout.tsx   # Login/Register layout
│
├── routes/              # Routing configuration
│   └── index.tsx        # Central router with all routes
│
├── services/            # Global services
│   └── api.ts           # Axios instance with interceptors
│
├── hooks/               # Global custom hooks
│   └── useAuth.ts       # (to be created)
│
├── utils/               # Utility functions
│   └── formatters.ts    # (to be created)
│
├── constants/           # App-wide constants
│   └── index.ts         # (to be created)
│
├── types/               # Global TypeScript types
│   └── index.ts
│
├── App.tsx              # Root component with RouterProvider
├── main.tsx             # Entry point
└── index.css            # Global styles

```

## Module Pattern

Each feature module follows this pattern:

### Pages
- **ListPage**: Display records in a table
- **DetailPage**: Show single record details
- **CreatePage**: Form to create new record
- **EditPage**: Form to edit existing record (optional)

### Services
API calls for the module using the shared `apiClient`:
```typescript
export const customerService = {
  getAll: () => apiClient.get<Customer[]>('/customers'),
  getById: (id: number) => apiClient.get<Customer>(`/customers/${id}`),
  create: (data: CreateCustomerRequest) => apiClient.post<Customer>('/customers', data),
  update: (id: number, data: UpdateCustomerRequest) => apiClient.put<Customer>(`/customers/${id}`, data),
  delete: (id: number) => apiClient.delete(`/customers/${id}`),
};
```

### Types
TypeScript interfaces matching backend DTOs:
```typescript
export interface Customer {
  id: number;
  tenantId: number;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address?: string;
}

export interface CreateCustomerRequest {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address?: string;
}
```

### Hooks
Custom React hooks for module-specific logic:
```typescript
export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      const data = await customerService.getAll();
      setCustomers(data);
      setLoading(false);
    };
    fetchCustomers();
  }, []);

  return { customers, loading };
};
```

## Routing

All routes are defined in `routes/index.tsx` using React Router's `createBrowserRouter`:

```typescript
const router = createBrowserRouter([
  {
    path: '/',
    element: <ProtectedRoute><MainLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'customers', element: <CustomersListPage /> },
      { path: 'customers/:id', element: <CustomerDetailPage /> },
      // ... other routes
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
```

## API Client

Configured Axios instance with interceptors:

**Request Interceptor**: Adds JWT token to all requests
```typescript
config.headers.Authorization = `Bearer ${token}`;
```

**Response Interceptor**: Handles 401 errors (logout and redirect)

## State Management

Currently using React's built-in state management:
- `useState` for component state
- `useContext` for global state (optional)

**Future Enhancement**: Add Redux Toolkit or Zustand for complex state

## Authentication Flow

1. User submits login form
2. `authService.login()` calls `/api/auth/login`
3. Token stored in `localStorage`
4. API client adds token to all subsequent requests
5. `ProtectedRoute` checks token validity
6. 401 response triggers logout and redirect to login

## Environment Variables

**Development** (`.env.development`):
```
VITE_API_BASE_URL=https://localhost:7001/api
```

**Production** (`.env.production`):
```
VITE_API_BASE_URL=https://api.curtainsaas.com
/api
```

## Development Commands

```bash
# Install dependencies
npm install

# Run dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Next Steps

### Immediate Tasks
1. Implement service layer for each module
2. Add TypeScript types matching backend DTOs
3. Build reusable components (DataTable, Form, Modal)
4. Implement form validation (React Hook Form + Yup)
5. Add loading states and error handling

### UI Components to Create
- `DataTable` - Reusable table with sorting, filtering
- `FormField` - Standardized form input
- `Modal` - Reusable modal dialog
- `Button` - Styled button variants
- `Card` - Content container
- `Badge` - Status badges
- `Spinner` - Loading indicator

### State Management
- Add React Query for server state caching
- Implement optimistic updates
- Add pagination and infinite scrolling

### Testing
- Add React Testing Library
- Write unit tests for services
- Write integration tests for forms

---

**Last Updated**: March 10, 2026
