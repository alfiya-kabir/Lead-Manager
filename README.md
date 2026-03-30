# Lead Management MVP - Frontend

A modern React application for multi-tenant lead management with comprehensive internationalization support and dynamic form generation.

## 🚀 Features

- **Multi-Tenant Lead Management**: Complete CRUD operations with tenant isolation
- **Dynamic Forms**: Template-driven form generation with custom field support
- **Real-Time Updates**: Live data synchronization with backend APIs
- **Modern UI Components**: Modal systems, data tables, forms with validation
- **Authentication Integration**: JWT-based authentication with role management
- **TypeScript**: Full type safety with backend API integration
- **Internationalization Ready**: i18n framework with RTL support (Arabic in progress)

## 🛠 Technology Stack

- **React 18+** with TypeScript
- **Vite** for fast development and optimized builds
- **React-i18next** for internationalization
- **Context API + Custom Hooks** for state management
- **Tailwind CSS** for styling (extensible)
- **ESLint + TypeScript ESLint** for code quality

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Base UI components (Button, Modal, etc.)
│   ├── leads/           # Lead-specific components
│   └── auth/            # Authentication components
├── pages/               # Application pages/routes
├── hooks/               # Custom React hooks
├── services/            # API service layer
├── context/             # React Context providers
├── types/               # TypeScript type definitions
└── utils/               # Utility functions
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Start Development Server**
```bash
npm run dev
```

3. **Build for Production**
```bash
npm run build
```

### Environment Configuration

Create a `.env.local` file:
```env
VITE_API_BASE_URL=https://f1ebc1fef674.ngrok-free.app
VITE_ENVIRONMENT=development
```

## 📋 Available Scripts

- `npm run dev` - Start development server (port 5173)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler check

## 🔧 Key Components

### Lead Management
- **LeadsList**: Main leads table with filtering and pagination
- **AddLeadModal**: Dynamic form for creating leads
- **EditLeadModal**: Update lead information with validation
- **ViewLeadDrawer**: Detailed lead view with activity timeline
- **DeleteLeadDialog**: Confirmation dialog for lead deletion

### Platform Administration (Updated)
- **TenantProvisioningWizard**: Multi-step tenant creation with enhanced type safety
- **TenantIndustryTemplateStep**: Industry template selection with improved null handling
- **MigrationCompletionStep**: Migration status tracking with comprehensive error handling
- **Template Designer**: Drag-and-drop form builder with TypeScript improvements

### Authentication
- **LoginPage**: User authentication with JWT token handling
- **AuthProvider**: Context provider for user session management

### Forms
- **DynamicForm**: Template-driven form generation
- **FormField**: Reusable form input components with validation
- **MultiStepForm**: Complex form workflows

## 🌐 Backend Integration

The frontend integrates with a Spring Boot backend via REST APIs:

- **Authentication**: JWT token-based authentication
- **Lead Management**: Full CRUD operations with real-time updates
- **Multi-Tenant**: Automatic tenant context handling
- **Dynamic Fields**: Template-based field configuration
- **File Upload**: Document and image handling

### API Service Layer

```typescript
// Example API usage
import { leadService } from './services/leadService';

const leads = await leadService.getLeads({
  page: 0,
  size: 20,
  search: 'john'
});

const newLead = await leadService.createLead({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com'
});
```

## 🌍 Internationalization

The application uses React-i18next for multi-language support:

- **English (en)**: Default language (LTR)
- **Arabic (ar)**: RTL support (in progress)
- **Dynamic Loading**: Language resources loaded on demand
- **Context Switching**: Real-time language switching

## 🎨 Styling & Theming

- **Tailwind CSS**: Utility-first CSS framework
- **CSS Modules**: Component-scoped styling
- **RTL Support**: Right-to-left layout capability
- **Responsive Design**: Mobile-first approach

## 🔍 Development Notes

### Code Quality
- **TypeScript**: Strict mode enabled for type safety with enhanced type annotations
- **ESLint**: Extended rules for React and TypeScript with recent lint fixes
- **Prettier**: Code formatting (configurable)
- **Recent Improvements**: Comprehensive cleanup of unused imports and variables
- **Type Safety**: Enhanced null checking and optional chaining across components
- **Error Handling**: Improved error handling in platform administration components

### Performance
- **Vite**: Fast HMR and optimized builds
- **Code Splitting**: Lazy loading for routes and components
- **Bundle Analysis**: Build size optimization

## 🤝 Contributing

1. Follow TypeScript strict mode guidelines
2. Use functional components with hooks
3. Implement proper error handling
4. Add comprehensive TypeScript types
5. Test components with various data scenarios
6. Ensure responsive design compatibility

## ESLint Configuration

For production applications, enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
