# InstantPe – Digital Banking Application

InstantPe is a full-stack digital banking web application developed using **React.js, Java, Spring Boot, and PostgreSQL**. It provides a secure and user-friendly platform for managing bank accounts, performing simulated financial transactions, handling UPI payments, and tracking transaction history.

The application follows a decoupled frontend and backend architecture, with RESTful APIs connecting the React frontend to the Spring Boot backend. It implements JWT-based authentication and Spring Security to protect user-specific financial data.

## Features

### 1. User Authentication and Security
- User registration and login using mobile number and password.
- JWT-based authentication and authorization.
- Secure API access using Spring Security.
- User-specific access to accounts and transaction data.
- Sensitive account information protected through PIN/biometric-style verification in the frontend.

### 2. Dashboard
- Overview of banking services and account activities.
- Quick navigation to payments, wallet, bank accounts, and transactions.
- Notifications for important application activities.

### 3. Bank Account Management
- Add and manage multiple bank accounts.
- Support for savings and current account types.
- Set a default bank account.
- View account details and balances.
- Delete eligible bank accounts with transaction-history and balance restrictions.

### 4. UPI Payment System
- Send simulated UPI payments using saved recipients.
- Save, view, and delete UPI recipients.
- Support for UPI ID and mobile-number-based recipient details.
- Receive simulated demo payments.
- Validate account ownership and available balance before processing payments.
- Maintain UPI transaction history.

### 5. Bank Transfers
- Perform simulated bank-to-bank fund transfers.
- Support for self-account transfers.
- Validate account details and available balance.
- Maintain transaction records.

### 6. Digital Wallet
- Add money to the wallet using a linked bank account.
- Withdraw money from the wallet.
- Maintain wallet transaction history.
- Validate balances and funding sources.

### 7. Transaction Management
- View transaction history.
- Track successful and failed transactions where supported.
- View transaction details, amounts, descriptions, and timestamps.
- Maintain persistent transaction records in PostgreSQL.

### 8. Additional Features
- QR-code generation for receiving payments.
- QR-code scanning for payment workflows.
- User profile management.
- Application settings.
- Notification management.
- Responsive user interface.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Build Tool | Vite |
| Backend | Java, Spring Boot, Spring MVC |
| Security | Spring Security, JWT |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| API Communication | REST APIs, JSON |
| Testing | Postman |
| Build Tool | Maven |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Database Hosting | Neon PostgreSQL |

## Application Architecture

InstantPe follows a decoupled client-server architecture.

```text
                 USER
                   |
                   v
          React.js Frontend
             (Vite)
                   |
             HTTP / REST
                   |
                   v
          Spring Boot Backend
                   |
          Spring Security
             + JWT Auth
                   |
                   v
          Service Layer
                   |
                   v
          Spring Data JPA
                   |
                   v
             PostgreSQL
```

### Frontend
The React frontend provides the user interface and communicates with backend REST APIs. React Context API is used to manage application-level state and shared data.

### Backend
The Spring Boot backend follows a layered architecture:

- **Controller Layer:** Handles HTTP requests and API responses.
- **Service Layer:** Implements business logic and transaction workflows.
- **Repository Layer:** Handles database operations using Spring Data JPA.
- **Entity Layer:** Represents database tables and relationships.
- **DTO Layer:** Transfers structured data between the frontend and backend.

### Database
PostgreSQL is used for persistent storage of users, bank accounts, recipients, wallets, and transaction records.

## Project Structure

```text
InstantPe/
│
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── public/
│
├── banking-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/banking/backend/
│   │       │       ├── config/
│   │       │       ├── controller/
│   │       │       ├── dto/
│   │       │       ├── entity/
│   │       │       ├── exception/
│   │       │       ├── filter/
│   │       │       ├── repository/
│   │       │       ├── security/
│   │       │       └── service/
│   │       │
│   │       └── resources/
│   │           └── application.properties
│   │
│   ├── pom.xml
│   ├── mvnw
│   └── Dockerfile
│
├── package.json
├── package-lock.json
├── vite.config.js
├── vercel.json
└── README.md
```

## Installation and Setup

Follow these instructions to run InstantPe locally.

### Prerequisites

Install the following:

- Java 21 or later compatible with the project.
- Node.js and npm.
- PostgreSQL.
- Git.
- Postman (optional, for API testing).

### 1. Clone the Repository

```bash
git clone https://github.com/1ChoudharY0001/InstantPe.git

cd InstantPe
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd banking-backend
```

Configure the database in `src/main/resources/application.properties` or provide the required environment variables.

Create a PostgreSQL database:

```sql
CREATE DATABASE banking_db;
```

Configure the following environment variables:

| Variable | Description |
|---|---|
| `DB_URL` | PostgreSQL JDBC connection URL |
| `DB_USERNAME` | PostgreSQL username |
| `DB_PASSWORD` | PostgreSQL password |
| `JWT_SECRET` | Base64-encoded JWT signing secret |
| `FRONTEND_URL` | Frontend origin for CORS configuration |
| `PORT` | Backend server port (defaults to 8080) |

Example local configuration:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/banking_db
spring.datasource.username=postgres
spring.datasource.password=YOUR_DB_PASSWORD
```

Do not commit actual passwords or JWT secrets to GitHub.

Build and run the backend:

```bash
./mvnw clean package -DskipTests
```

```bash
./mvnw spring-boot:run
```

The backend will be available at:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal and navigate to the project root:

```bash
cd InstantPe
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## API Modules

The backend exposes RESTful APIs for the following modules:

| Module | Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Bank Accounts | `/api/accounts` |
| Wallet | `/api/wallet` |
| Bank Transfers | `/api/transfers` |
| UPI Recipients | `/api/upi-recipients` |
| UPI Payments | `/api/upi-payments` |
| Health Check | `/api/health` |

All protected endpoints require valid JWT authentication through the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Testing

Backend APIs were tested using **Postman**.

Testing includes:
- User registration and login.
- JWT authentication and protected endpoints.
- Bank account creation and management.
- Wallet deposits and withdrawals.
- Bank transfer workflows.
- UPI recipient management.
- UPI payment and demo-receive workflows.
- Transaction history retrieval.
- Validation of insufficient balances and unauthorized access.

## Deployment

The application uses separate hosting services for the frontend, backend, and database.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| PostgreSQL Database | Neon |
| Source Code | GitHub |

The frontend connects to the deployed backend through the `VITE_API_BASE_URL` environment variable.

The backend uses environment variables for database connectivity, JWT configuration, and frontend CORS settings.

## Security Considerations

- JWT-based authentication for protected API endpoints.
- Password-based user authentication.
- User-specific resource ownership validation.
- Server-side validation of financial transaction requests.
- Balance checks before processing transactions.
- Database transaction management for financial operations.
- Environment-based configuration for sensitive credentials.

## Important Disclaimer

**InstantPe is an educational and demonstration project.**

All UPI payments, bank transfers, wallet operations, and money movements are simulated within the application's database.

The application is not integrated with actual banking systems, NPCI, UPI payment gateways, or real financial institutions. No real money is transferred.

## Future Enhancements

- Integration with authorized payment gateway APIs.
- OTP-based authentication and verification.
- Enhanced fraud detection and transaction monitoring.
- Advanced analytics and spending insights.
- Improved mobile application support.
- Additional security and audit mechanisms.

## Author

**Choudhary**

GitHub: [1ChoudharY0001](https://github.com/1ChoudharY0001)

Project Repository: [InstantPe](https://github.com/1ChoudharY0001/InstantPe)
