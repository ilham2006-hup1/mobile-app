# Full-Stack E-Commerce Mobile Application

A full-stack e-commerce mobile application developed using **React Native, Expo, Node.js, Express, and MongoDB**. It allows customers to browse and purchase products while sellers manage their stores and customer orders.

## 1. Project Overview

The application provides two role-based interfaces: **Client** and **Seller**.

Main features:
- User authentication (Sign In / Sign Up).
- Product browsing, search and category filtering.
- Product details and shopping cart.
- Order placement and tracking.
- Seller dashboard and product management.
- Customer order management.

## 2. Mobile Frontend – React Native & Expo

The mobile application is built with React Native and Expo, providing a dedicated interface for both clients and sellers.

### Authentication

- The application opens directly on the Login screen.
- Users can Sign In or Sign Up with role selection.
- Quick demo accounts are available for testing.
- After successful authentication, the application displays the appropriate interface according to the user's role.
- JWT tokens are used to maintain authenticated sessions.

### Client Interface

The client interface provides a complete shopping experience:

- **StoreHeader:** Displays user information and navigation options, including My Orders, Cart and Sign Out.
- **ProductsScreen:** Displays the product catalog with search and category filters (Clothes, Shoes and Accessories).
- **ProductCard:** Presents product images, prices, stock availability and Add to Cart functionality.
- **ProductDetailsScreen:** Displays detailed product information.
- **CartScreen:** Allows users to manage quantities, remove products, calculate totals and place orders.
- **OrdersScreen:** Displays order history and order statuses.

### Seller Interface

The seller interface provides store and order management functionalities:

- **StoreHeader:** Provides access to the seller dashboard, customer orders and account actions.
- **ProductsScreen:** Displays products available for management.
- **ProductCard:** Provides Edit and Delete actions instead of Add to Cart.
- **ProductDetailsScreen:** Allows sellers to view, edit and delete products.
- **Product Management:** Sellers can add products with their name, price, stock, category, image and description.
- **OrdersScreen:** Displays customer orders and allows sellers to update their statuses (Pending, Confirmed, Delivered or Cancelled).

### Frontend Architecture and State Management

- **AuthContext.js:** Manages authentication state, user information and JWT.
- **CartContext.js:** Manages the global shopping cart and persists cart data using AsyncStorage.
- **api.js:** Handles communication with the backend and automatically resolves the API address depending on the environment (LAN IP, Android Emulator `10.0.2.2`, or localhost).
- **imageMap.js:** Maps 61 bundled local product images to their corresponding products.
- **theme/colors.js:** Defines the application's visual color palette.

## 3. Backend – Node.js, Express & MongoDB

The backend provides the REST API used by the mobile application. It handles authentication, product management, orders and database operations.

**Technologies:**
- Node.js and Express 5.
- MongoDB and Mongoose 9.
- JWT and bcryptjs for authentication and password security.
- express-rate-limit for request rate limiting.
- CORS and dotenv for configuration.

### Database Models

The application uses three main models:

- **User:** User information, credentials and roles.
- **Product:** Product details, prices, categories and stock.
- **Order:** Customer orders, purchased items, totals and statuses.

### REST API & Security

The backend provides endpoints for authentication, products and orders.

Role-Based Access Control (RBAC) ensures that clients and sellers can only access authorized operations.

- `401 Unauthorized`: Missing or invalid authentication token.
- `403 Forbidden`: Authenticated user without the required permissions.

Both the web and mobile applications share the same backend and MongoDB database.

## 4. How to Run the Application

### Prerequisites

- Node.js and npm.
- MongoDB or MongoDB Atlas.
- Visual Studio Code.
- Expo Go or an Android Emulator.

### Step 1 – Start the Backend

Open the first VS Code terminal:

```powershell
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key
```

Initialize the database:

```bash
npm run seed
```

Start the server:

```bash
npm run dev
```

Keep the terminal open.

### Step 2 – Start the Mobile Application

Open a second VS Code terminal:

```powershell
cd classical-mobile
npm install
```

For a physical device, configure your computer's LAN IP:

```powershell
$env:REACT_NATIVE_PACKAGER_HOSTNAME="YOUR_LOCAL_IP"
```

Start Expo:

```bash
npx expo start -c
```

### Step 3 – Run the Application

- **Physical Device:** Open Expo Go and scan the QR code. Both devices must be connected to the same Wi-Fi network.
- **Android Emulator:** Press `a` in the Expo terminal.
- **Web Browser:** Press `w` if web dependencies are configured.

### Demo Accounts

| Role | Email |
|---|---|
| Client | amina@client.dz |
| Seller | karim@boutique.dz |

Quick demo login buttons are also available on the authentication screen.

## 5. Technologies Used

**Frontend:** React Native, Expo, JavaScript, React Navigation, AsyncStorage.

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs.

**Communication:** REST API, HTTP requests, JSON.

---

**Author:** Ilham Ferrat

Full-Stack E-Commerce Mobile Application
