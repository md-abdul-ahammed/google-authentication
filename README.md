# Devsfit React Frontend

This React application integrates with the Devsfit microservices backend to provide a complete gym management system.

## Features

- **Authentication**: Google OAuth and email/password login
- **Protected Routes**: Secure access to dashboard and user-specific content
- **Package Management**: View available gym packages and subscriptions
- **Company Integration**: Display partner companies and locations
- **Responsive Design**: Mobile-friendly interface

## Architecture

The app connects to the Devsfit microservices architecture through an API Gateway:

- **API Gateway** (port 3000) - Single entry point for all services
- **Auth Service** (port 3020) - Authentication and user management
- **User Service** (port 3002) - User profiles and management
- **Package Service** (port 3003) - Gym packages and subscriptions
- **Company Service** (port 3030) - Company management

## Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Devsfit microservices backend running

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```env
REACT_APP_API_BASE_URL=http://localhost:3000/api/v1
REACT_APP_FRONTEND_URL=http://localhost:3001
REACT_APP_GOOGLE_CLIENT_ID=283486870397-i08frsj9le79gvgpk0kcg0t8ki4s9f0s.apps.googleusercontent.com
```

3. Start the development server:
```bash
npm start
```

The app will be available at `http://localhost:3000`.

## Project Structure

```
src/
├── components/
│   ├── Dashboard.js          # Main dashboard with packages and companies
│   └── ProtectedRoute.js     # Route protection component
├── contexts/
│   └── AuthContext.js        # Authentication context and provider
├── services/
│   └── api.js               # API client for microservices communication
├── App.js                   # Main app component with routing
├── App.css                  # Styles for the application
└── index.js                 # App entry point
```

## API Integration

The app uses a centralized API client (`src/services/api.js`) that:

- Handles authentication tokens automatically
- Implements token refresh logic
- Provides methods for all microservice endpoints
- Manages error handling and redirects

### Available Endpoints

**Authentication:**
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/profile` - Get user profile
- `GET /api/v1/auth/google` - Google OAuth
- `POST /api/v1/auth/verify-otp` - Verify OTP

**Data:**
- `GET /api/v1/packages` - Get packages (authenticated)
- `GET /api/v1/public/packages` - Get public packages
- `GET /api/v1/companies` - Get companies
- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/:id` - Get user by ID

## Authentication Flow

1. **Login**: Users can authenticate via Google OAuth or email/password
2. **Token Management**: JWT tokens are stored in localStorage and automatically refreshed
3. **Protected Routes**: Dashboard and other sensitive pages require authentication
4. **Auto-logout**: Users are redirected to login when tokens expire

## Development

### Adding New Features

1. **New API Endpoints**: Add methods to `src/services/api.js`
2. **New Components**: Create in `src/components/`
3. **New Routes**: Add to `src/App.js` routing configuration
4. **Styling**: Update `src/App.css` or create component-specific CSS

### Environment Configuration

The app supports different environments through environment variables:

- `REACT_APP_API_BASE_URL`: Backend API base URL
- `REACT_APP_FRONTEND_URL`: Frontend URL for CORS
- `REACT_APP_GOOGLE_CLIENT_ID`: Google OAuth client ID

## Deployment

### Production Build

```bash
npm run build
```

### Environment Variables for Production

Update `.env` for production:

```env
REACT_APP_API_BASE_URL=https://api.devsfit.com/api/v1
REACT_APP_FRONTEND_URL=https://devsfit.com
REACT_APP_GOOGLE_CLIENT_ID=your-production-google-client-id
```

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the backend CORS configuration includes your frontend URL
2. **Authentication Issues**: Check that the API Gateway is running and accessible
3. **Token Refresh Failures**: Verify the refresh token endpoint is working

### Backend Requirements

The microservices backend must be running with:

- API Gateway on port 3000
- All required services (Auth, User, Package, Company)
- CORS configuration for the frontend domain
- Valid SSL certificates for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the Devsfit gym management system.