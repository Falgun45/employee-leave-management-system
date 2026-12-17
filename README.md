

# People Operations — Employee Leave Management System



A full-stack Employee Leave Management System built using React.js, Node.js, Express.js and PostgreSQL.



The application provides a secure workspace for employees to submit and track leave requests, while administrators can review, approve or reject applications.



\---



## Project Overview



People Operations is designed to simplify employee leave management through a centralized application with role-based access.



### Employee Features



\- Secure login using email and password.

\- Personalized employee dashboard.

\- View total, pending, approved and rejected leave requests.

\- Submit new leave applications.

\- View personal leave request history.

\- Track application status.

\- Prevent overlapping pending or approved leave requests.



### Admin Features



\- Secure administrator login.

\- View all employee leave requests.

\- View employee details.

\- Filter requests by status.

\- Approve or reject pending applications.

\- View overall leave statistics.

\- Paginated leave request listing.



\---



## Technology Stack



| Component | Technology |

|---|---|

| Frontend | React.js |

| Build Tool | Vite |

| Styling | Custom CSS |

| Icons | Lucide React |

| Routing | React Router DOM |

| Backend | Node.js |

| API Framework | Express.js |

| Database | PostgreSQL |

| Authentication | JWT |

| Password Security | bcryptjs |

| Validation | express-validator |



\---



## Project Structure



```text

employee-leave-management/

│

├── client/

│   ├── public/

│   ├── src/

│   │   ├── components/

│   │   ├── context/

│   │   ├── pages/

│   │   ├── services/

│   │   ├── App.jsx

│   │   ├── main.jsx

│   │   └── index.css

│   ├── .env.example

│   └── package.json

│

├── server/

│   ├── config/

│   ├── controllers/

│   ├── middleware/

│   ├── routes/

│   ├── scripts/

│   ├── utils/

│   ├── .env.example

│   ├── server.js

│   └── package.json

│

├── database/

│   └── schema.sql

│

├── postman/

│

├── screenshots/

│

└── README.md

```



\---



## Prerequisites



Install the following software before running the project:



\- Node.js and npm

\- PostgreSQL

\- Git



\---



## Installation and Setup



### 1. Clone the Repository



```bash

git clone YOUR\_GITHUB\_REPOSITORY\_URL

cd employee-leave-management

```



### 2. Create the Database



Open PostgreSQL and execute:



```sql

CREATE DATABASE employee\_leave\_db;

```



### 3. Import Database Schema



From the project root directory:



```bash

psql -U postgres -h localhost -p 5432 -d employee\_leave\_db -f database/schema.sql

```



This creates the required Users and Leave Requests tables and indexes.



### 4. Configure the Backend



Navigate to the server directory:



```bash

cd server

```



Install dependencies:



```bash

npm install

```



Create your environment file:



```bash

copy .env.example .env

```



Update the `.env` file with your PostgreSQL password and a newly generated JWT secret.



Required configuration:



```env

PORT=5000

NODE\_ENV=development



DB\_HOST=localhost

DB\_PORT=5432

DB\_NAME=employee\_leave\_db

DB\_USER=postgres

DB\_PASSWORD=your\_postgresql\_password



JWT\_SECRET=your\_long\_random\_secret

JWT\_EXPIRES\_IN=1d



CLIENT\_URL=http://localhost:5173

```



### 5. Create Demo Accounts



Run the seed script:



```bash

node scripts/seedUsers.js

```



The script creates or updates the administrator and employee accounts using bcrypt password hashing.



Demo credentials configured in the example environment:



**Administrator**



\- Email: admin@leave.test

\- Password: AdminDemo@2026



**Employee**



\- Email: employee@leave.test

\- Password: EmployeeDemo@2026



These accounts are intended only for local demonstration and testing.



### 6. Start the Backend



```bash

npm run dev

```



Backend URL:



```text

http://localhost:5000

```



Health Check:



```text

http://localhost:5000/api/health

```



### 7. Configure the Frontend



Open another terminal:



```bash

cd client

npm install

```



Create the frontend environment file:



```bash

copy .env.example .env

```



Add the following configuration:



```env

VITE\_API\_URL=http://localhost:5000/api

```



### 8. Start the Frontend



```bash

npm run dev

```



Frontend URL:



```text

http://localhost:5173

```



\---



## REST API Documentation



All APIs use the base URL:



```text

http://localhost:5000/api

```



### Authentication



| Method | Endpoint | Description |

|---|---|---|

| POST | /auth/login | Authenticate a user |

| GET | /auth/me | Fetch authenticated user profile |



### Leave Management



| Method | Endpoint | Description |

|---|---|---|

| POST | /leaves | Submit a leave request |

| GET | /leaves | Fetch leave requests |

| GET | /leaves/summary | Fetch leave statistics |

| PATCH | /leaves/:id/status | Approve or reject a request |



Protected API requests require:



```http

Authorization: Bearer YOUR\_JWT\_TOKEN

```



\---



## Business Logic



The following business rules are implemented:



1\. Employees can submit leave requests.

2\. Employees cannot approve or reject their own requests.

3\. Only administrators can approve or reject requests.

4\. End date cannot be earlier than start date.

5\. Overlapping pending or approved leave requests are prevented for the same employee.

6\. Employees can only view their own leave requests.

7\. Approved or rejected requests cannot be processed again.



\---



## Security Features



\- JWT-based authentication.

\- bcrypt password hashing.

\- Role-based access control.

\- Protected administrator routes.

\- Request validation.

\- Rate limiting.

\- Security headers using Helmet.

\- Passwords excluded from API responses.

\- Environment variables for sensitive configuration.



\---



## API Testing



API endpoints can be tested using Postman.



The Postman collection and API testing screenshots are provided in the `postman` and `screenshots` directories.



\---



## Database Design



### Users Table



Stores employee and administrator information.



### Leave Requests Table



Stores employee leave applications and their approval status.



Each leave request is associated with a user through a foreign key relationship.



Refer to `database/schema.sql` for the complete database schema.



\---






## Application Screenshots

### Login Page
![Login Page](screenshots/login-page.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Employee Dashboard
![Employee Dashboard](screenshots/employee-dashboard.png)

### Leave Application Form
![Leave Application Form](screenshots/leave-application.png)

### Leave History
![Leave History](screenshots/leave-history.png)

### API Testing Evidence

All 16 API testing screenshots are available here:

[View API Testing Screenshots](screenshots/api-testing/)

[View Postman Collection](postman/People-Operations.postman_collection.json)


\---



## Future Enhancements



\- Monthly leave statistics.

\- Attendance tracking features.

\- Advanced reporting.

\- Email notifications.

\- Production deployment.



\---



## Project Objective



This project demonstrates practical implementation of frontend development, backend REST APIs, relational database design, authentication, authorization and leave management business logic.



**Project:** Employee Leave Management System

**Category:** Full Stack Web Development

**Frontend:** React.js

**Backend:** Node.js and Express.js

**Database:** PostgreSQL
