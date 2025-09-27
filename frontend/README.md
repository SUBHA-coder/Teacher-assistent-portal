# Frontend - Educational Portal

React frontend application for the Educational Portal with modern UI components and responsive design.

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

The application will open in your browser at `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── auth/           # Authentication components
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── student/        # Student-specific components
│   │   │   └── StudentDashboard.js
│   │   ├── professor/      # Professor-specific components
│   │   │   └── ProfessorDashboard.js
│   │   ├── assignments/    # Assignment-related components
│   │   │   ├── AssignmentDetail.js
│   │   │   └── CodingTest.js
│   │   └── common/         # Shared components
│   │       ├── Layout.js
│   │       └── LoadingSpinner.js
│   ├── context/
│   │   └── AuthContext.js  # Authentication context
│   ├── App.js              # Main app component
│   ├── index.js            # Entry point
│   └── index.css           # Global styles with TailwindCSS
├── package.json
├── tailwind.config.js      # TailwindCSS configuration
└── postcss.config.js       # PostCSS configuration
```

## 🎨 UI Components

### Authentication Components

#### Login Component
- Role selection (Student/Professor)
- Email and password authentication
- Error handling and validation
- Responsive design

#### Register Component
- Separate forms for Students and Professors
- Form validation
- Password confirmation
- Dynamic fields based on user type

### Dashboard Components

#### Student Dashboard
- Assignment statistics overview
- Upcoming deadlines
- Recent submissions
- Quick access to assignments
- Grade tracking

#### Professor Dashboard
- Assignment management
- Submission statistics
- Student overview
- Quick action buttons
- Grading interface

### Assignment Components

#### Assignment Detail
- Assignment information display
- Submission forms for normal assignments
- File upload support
- Submission status tracking
- Grade and feedback display

#### Coding Test
- Monaco Editor integration
- Real-time timer
- Test case display
- Code submission
- Language selection
- Auto-submission on timeout

### Common Components

#### Layout
- Responsive sidebar navigation
- Top bar with user info
- Mobile-friendly design
- Role-based menu items

#### Loading Spinner
- Reusable loading indicator
- Multiple sizes
- Consistent styling

## 🎨 Styling

### TailwindCSS Configuration
The project uses TailwindCSS with a custom configuration:

```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          // ... custom color palette
        }
      }
    }
  }
}
```

### Custom CSS Classes
Pre-defined utility classes for consistent styling:

```css
.btn-primary     /* Primary button styling */
.btn-secondary   /* Secondary button styling */
.btn-danger      /* Danger button styling */
.input-field     /* Form input styling */
.card           /* Card container styling */
.sidebar-item   /* Sidebar navigation items */
```

## 🔧 State Management

### Authentication Context
The app uses React Context for authentication state:

```javascript
const AuthContext = createContext();

// Provides:
// - isAuthenticated: boolean
// - user: user object
// - token: JWT token
// - login: login function
// - register: registration function
// - logout: logout function
```

### Usage Example
```javascript
import { useAuth } from './context/AuthContext';

function MyComponent() {
  const { user, login, logout } = useAuth();
  
  // Use authentication state and methods
}
```

## 🚀 Available Scripts

### Development
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App
```

### Production Build
```bash
npm run build
```
Creates optimized production build in `build/` directory.

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Mobile Features
- Collapsible sidebar
- Touch-friendly buttons
- Optimized forms
- Responsive tables

## 🔌 API Integration

### Axios Configuration
```javascript
// Default base URL
axios.defaults.baseURL = 'http://localhost:5000/api';

// Automatic token attachment
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
```

### API Endpoints Used
- Authentication: `/api/auth/*`
- Assignments: `/api/assignments/*`
- Submissions: `/api/submissions/*`
- Students: `/api/students/*`
- Professors: `/api/professors/*`

## 🎯 Key Features

### Student Features
- **Dashboard**: Overview of assignments and grades
- **Assignment Viewing**: Detailed assignment information
- **File Upload**: Support for multiple file types
- **Coding Tests**: Real-time code editor with timer
- **Grade Tracking**: View scores and feedback

### Professor Features
- **Assignment Management**: Create and manage assignments
- **Student Overview**: View all registered students
- **Grading Interface**: Grade submissions with feedback
- **Statistics**: Track submission and grading metrics

### Shared Features
- **Authentication**: Secure login and registration
- **Responsive Design**: Works on all devices
- **Real-time Updates**: Live timer and status updates
- **Error Handling**: Comprehensive error messages

## 🛠️ Development Tools

### Code Editor
- Monaco Editor for coding tests
- Syntax highlighting
- Multiple language support
- Auto-completion

### Form Handling
- Controlled components
- Validation
- Error display
- File upload support

### Routing
- React Router DOM
- Protected routes
- Role-based access
- Navigation guards

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Static Hosting
The build folder can be deployed to:
- Vercel
- Netlify
- AWS S3
- GitHub Pages

### Environment Variables
Create `.env` file for production:
```env
REACT_APP_API_URL=https://your-api-domain.com/api
```

## 🔧 Customization

### Adding New Components
1. Create component in appropriate directory
2. Import and use in parent components
3. Follow existing naming conventions
4. Use TailwindCSS for styling

### Modifying Styles
1. Update `tailwind.config.js` for theme changes
2. Add custom CSS in `index.css`
3. Use existing utility classes when possible

### Adding New Routes
1. Add route in `App.js`
2. Create corresponding component
3. Add navigation link in `Layout.js`
4. Implement proper authentication guards

## 🐛 Troubleshooting

### Common Issues
1. **API Connection**: Ensure backend is running on port 5000
2. **Authentication**: Check JWT token in localStorage
3. **File Uploads**: Verify file size and type restrictions
4. **Coding Tests**: Ensure Monaco Editor loads properly

### Debug Mode
Enable debug logging:
```javascript
// In browser console
localStorage.setItem('debug', 'true');
```

## 📊 Performance

### Optimization Features
- Code splitting with React.lazy
- Memoization with React.memo
- Optimized bundle size
- Lazy loading of components

### Bundle Analysis
```bash
npm install --save-dev webpack-bundle-analyzer
npm run build
npx webpack-bundle-analyzer build/static/js/*.js
```

## 🤝 Contributing

1. Follow existing code style
2. Use meaningful component names
3. Add proper error handling
4. Test on multiple devices
5. Update documentation

## 📄 License

This project is licensed under the MIT License.
