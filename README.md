# SpaceX Launch Tracker

A dynamic, single-page application (SPA) that presents SpaceX launch data as a compelling narrative-driven experience. Built using Laravel, React, and Inertia.js, this application allows users to track missions, engage with the community through comments, and build their personal space journey.

## 🚀 Narrative Theme

**"Your Journey to the Galaxy Begins Here"**

The application presents space exploration as a personal journey. Users don't just browse launches—they track missions, join a community, and become part of humanity's greatest adventure. The narrative is woven throughout:

- Hero sections emphasize the journey and adventure
- Section headers use thematic language ("The Future of Spaceflight Awaits", "A Legacy of Exploration")
- Personalization through "My Journey" page
- Community engagement through comments and tracking

## Technical Stack

### Backend
- **Laravel 10.x** (PHP Framework)
- **MySQL/PostgreSQL** (Database)
- **Laravel Breeze** (Authentication)
- **Guzzle HTTP** (API Client)

### Frontend
- **React 18.x**
- **Inertia.js** (SPA Framework)
- **Tailwind CSS** (Styling)
- **Lucide React** (Icons)
- **date-fns** (Date formatting)
- **Framer Motion** (Animations)
- **Three.js** (3D Graphics)

### API Integration
- **SpaceX API v5** (https://api.spacexdata.com/v5)
- HTTP Client with caching
- Error handling and retry logic

## Prerequisites

Before installing, ensure you have the following installed:

1. **PHP >= 8.1**
   - Required extensions: BCMath, Ctype, cURL, DOM, Fileinfo, JSON, Mbstring, OpenSSL, PCRE, PDO, Tokenizer, XML

2. **Composer** (PHP Dependency Manager)
   - Download from: https://getcomposer.org/

3. **Node.js >= 18.x and npm**
   - Download from: https://nodejs.org/

4. **MySQL >= 8.0 or PostgreSQL >= 13**
   - MySQL: https://dev.mysql.com/downloads/
   - PostgreSQL: https://www.postgresql.org/download/

5. **Git** (for version control)
   - Download from: https://git-scm.com/downloads

## Installation Instructions

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd spacex-launch-tracker
```

### Step 2: Install PHP Dependencies
```bash
composer install
```

### Step 3: Install Node.js Dependencies
```bash
npm install
```

### Step 4: Install Additional Dependencies
```bash
npm install three
npm install framer-motion
```

### Step 5: Environment Configuration
1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Generate application key:
   ```bash
   php artisan key:generate
   ```

3. Edit `.env` file and configure:
   
   **Database Configuration:**
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=spacex_tracker
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   ```
   
   **Application URL:**
   ```env
   APP_URL=http://localhost:8000
   ```
   
   **Cache Configuration (optional):**
   ```env
   CACHE_DRIVER=file
   SESSION_DRIVER=file
   ```

### Step 6: Create Database
Create a new database:
- **MySQL:** `CREATE DATABASE spacex_tracker;`
- **PostgreSQL:** `CREATE DATABASE spacex_tracker;`

### Step 7: Run Database Migrations
```bash
php artisan migrate
```

This will create the following tables:
- `users` (authentication)
- `password_reset_tokens`
- `failed_jobs`
- `personal_access_tokens`
- `favorites` (user-tracked missions)

### Step 8: Build Frontend Assets

**For development:**
```bash
npm run dev
```

**For production:**
```bash
npm run build
```

### Step 9: Start Development Server
```bash
php artisan serve
```

The application will be available at: **http://localhost:8000**

**For development with hot reload (frontend changes):**
- Terminal 1: `php artisan serve`
- Terminal 2: `npm run dev`

## Database Structure

### Users Table
- `id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `timestamps`

### Favorites Table
- `id`, `user_id`, `launch_api_id`, `launch_name`, `launch_date`, `rocket_name`, `image_url`, `mission_patch`, `launchpad`, `timestamps`
- Unique constraint on `(user_id, launch_api_id)`

## 🔌 API Integration

### SpaceX API v5
- **Base URL:** https://api.spacexdata.com/v5
- **Endpoints Used:**
  - `GET /launches/latest` - Latest launch
  - `GET /launches/upcoming` - Upcoming launches
  - `GET /launches/past` - Past launches
  - `GET /launches/{id}` - Specific launch
  - `POST /launches/query` - Search launches

### Caching Strategy
- Latest launch: 30 minutes
- Upcoming launches: 1 hour
- Past launches: 1 hour
- Individual launches: 1 hour

### Error Handling
- Retry logic for failed requests (up to 2 retries)
- Exponential backoff for retries
- Fallback to cached data when available
- User-friendly error messages

## Features Implemented

### Phase 1: Core Development & CRUD Implementation
- ✅ Dynamic data fetching from SpaceX API
- ✅ User authentication (registration, login, logout)
- ✅ Full CRUD for Favorites (Track/Untrack missions)
- ✅ Full CRUD for Comments (Create, Read, Update, Delete)
- ✅ Launch browsing (Upcoming, Past, Search)
- ✅ Launch detail pages with countdown timers
- ✅ Data consistency checks
- ✅ Error handling for API failures

### Phase 2: Polishing & Styling
- ✅ CSS animations and micro-interactions
- ✅ Enhanced narrative theme throughout
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Loading states and user feedback
- ✅ Smooth page transitions
- ✅ Hover effects and visual feedback

## User Roles & Functionality

### Guest Users
- Browse launches (upcoming, past)
- Search launches
- View launch details
- View comments
- Must register/login to track missions or comment

### Authenticated Users
- All guest functionality
- Track/Untrack missions
- View personal journey page
- Create, edit, and delete comments
- Manage profile

## Routes

### Public Routes
- `GET /` - Homepage
- `GET /launches/upcoming` - Upcoming launches
- `GET /launches/past` - Past launches
- `GET /launches/{id}` - Launch details
- `GET /launches-search` - Search launches
- `GET /login` - Login page
- `GET /register` - Registration page

### Authenticated Routes
- `GET /dashboard` - User dashboard
- `GET /journey` - User's tracked missions
- `POST /favorites` - Track a mission
- `DELETE /favorites/{id}` - Untrack a mission
- `POST /comments` - Create comment
- `PATCH /comments/{id}` - Update comment
- `DELETE /comments/{id}` - Delete comment
- `GET /profile` - Profile page
- `PATCH /profile` - Update profile
- `DELETE /profile` - Delete account

## Project Structure

### Backend (Laravel)
```
app/
  Http/
    Controllers/
      - LaunchController.php (Launch browsing)
      - FavoriteController.php (Track/Untrack missions)
      - CommentController.php (Comments CRUD)
      - ProfileController.php (User profile)
      - Auth/ (Authentication controllers)
  Models/
      - User.php
      - Favorite.php
      - Comment.php
  Services/
      - SpaceXApiService.php (API integration)

database/
  migrations/
      - create_users_table.php
      - create_favorites_table.php
      - create_comments_table.php

routes/
  - web.php (Web routes)
  - auth.php (Authentication routes)
```

### Frontend (React)
```
resources/js/
  Components/
            /-Effects
                  /- Squares.css
                   - Squares.jsx
      - AllLaunches Modal
      - ApplicationLogo.jsx
      - AuthModal.jsx
      - Checkbox.jsx
      - CountdownTimer.jsx (Launch countdown)
      - DangerButton.jsx
      - effects.jsx
      - InputError.jsx
      - InputLabel.jsx
      - JourneyModal.jsx
      - LaunchCard.jsx (Launch card component)
      - LaunchDetailsPanel.jsx
      - LaunchTimeline.jsx
      - Modal.jsx
      - NavLink.jsx
      - Preload.jsx
      - PrimaryButton.jsx
      - ProfileModal.jsx
      - ResponsiveNavLink.jsx
      - SecondaryButton.jsx
      - SpaceXRockets.jsx
      - SecondaryButton.jsx
      - TextInput.jsx
      - TrackButton.jsx (Track/Untrack button)
      
  Layouts/
      - AppLayout.jsx (Main layout)
      - AuthenticatedLayout.jsx
      - GuestLayout.jsx

   Pages/
         /Auth (Authentication pages)
         /Launches (Profile pages)
             - Upcoming.jsx
             - Past.jsx
             - Show.jsx (Launch details)
             - Search.jsx
         /Profile
               /Partials
                  -DeleteUserForm.jsx
                  - UpdatePasswordForm.jsx
                  - UpdateProfileInformationForm.jsx
             - Edit.jsx
      - Dashboard.jsx
      - Home.jsx (Homepage)
      - MyJourney.jsx (User favorites)
      - Welcome.jsx 
```

## Building for Production

1. **Optimize Composer autoloader:**
   ```bash
   composer install --optimize-autoloader --no-dev
   ```

2. **Build frontend assets:**
   ```bash
   npm run build
   ```

3. **Cache configuration:**
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

4. **Set environment to production:**
   ```env
   APP_ENV=production
   APP_DEBUG=false
   ```

5. **Ensure proper file permissions:**
   ```bash
   chmod -R 755 storage bootstrap/cache
   ```

## Troubleshooting

### Issue: "Class not found" errors
**Solution:** Run `composer dump-autoload`

### Issue: Frontend assets not loading
**Solution:** Run `npm run build` or `npm run dev`

### Issue: Database connection errors
**Solution:** Verify `.env` database credentials and ensure database exists

### Issue: API requests failing
**Solution:** Check internet connection and SpaceX API status. The app includes retry logic and fallback to cached data.

### Issue: "419 Page Expired" errors
**Solution:** Clear browser cache and ensure `APP_KEY` is set in `.env`

### Issue: Routes not working
**Solution:** Run `php artisan route:clear` and `php artisan route:cache`

### Issue: Caching issues
**Solution:** Run `php artisan cache:clear` and `php artisan config:clear`

## Performance Optimization

1. **API Caching:**
   - Launches are cached for 30-60 minutes
   - Reduces API calls and improves response time

2. **Database Indexing:**
   - Indexes on `user_id`, `launch_api_id` for fast lookups
   - Unique constraints prevent duplicate data

3. **Frontend Optimization:**
   - Code splitting with Inertia.js
   - Lazy loading for images
   - Optimized bundle size

4. **Production Recommendations:**
   - Use Redis for caching
   - Use queue workers for background tasks
   - Enable OPcache for PHP
   - Use CDN for static assets

## Security Considerations

- CSRF protection enabled
- SQL injection prevention via Eloquent ORM
- XSS protection via React's built-in escaping
- Password hashing via bcrypt
- Authentication middleware on protected routes
- Input validation on all forms
- Rate limiting on API endpoints (via Laravel)

## Testing

**Run PHP tests:**
```bash
php artisan test
```

**Run specific test suite:**
```bash
php artisan test --testsuite=Feature
php artisan test --testsuite=Unit
```

## Development Workflow

1. **Create feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and commit:**
   ```bash
   git add .
   git commit -m "Description of changes"
   ```

3. **Push and create pull request:**
   ```bash
   git push origin feature/your-feature-name
   ```

4. After review, merge to main branch

## Contributing

1. Follow PSR-12 coding standards for PHP
2. Use ESLint for JavaScript/React
3. Write tests for new features
4. Update documentation
5. Follow commit message conventions

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

## Contact & Support

For issues or questions:
- Create an issue in the repository
- Contact the development team

## Acknowledgments

- [SpaceX API](https://api.spacexdata.com) for providing launch data
- Laravel Framework
- React Community
- Inertia.js Team

---

**Built with ❤️ for space enthusiasts**
