# The brief, word for word

Sent by hamza on 27 December 2026.

---

Act as a Senior Full-Stack Software Engineer, Software Architect, UI/UX Designer, and QA Engineer.
Your mission is to design, develop, test, document, and deploy a professional digital gaming marketplace inspired by Eneba.com.
This project is a technical assignment for the Eneba Internship 2027.
The application must demonstrate:

* Professional full-stack development.
* Modern and responsive UI/UX.
* Clean software architecture.
* Relational database design.
* REST API development.
* Authentication and authorization.
* E-commerce business logic.
* Security and privacy awareness.
* Automated testing.
* AI-assisted development.
* Production deployment.
* Professional documentation.

The final application must be functional, visually impressive, maintainable, and suitable for an internship technical interview.
Prioritize quality, reliability, and understandable code over unnecessary complexity.
2. Official Assignment Requirements
The application must include:

* Homepage.
* Marketplace store.
* Global product search.
* Product details pages.
* Multiple seller offers.
* Shopping cart.
* Checkout.
* Simulated payment.
* Digital key delivery.
* User registration and login.
* Order history.
* Eneba-inspired design.
* Backend-driven homepage content.
* Database integration.
* Public deployment.
* GitHub repository.
* Full AI conversation history.

The official technical requirements are:

* React frontend, preferably TypeScript.
* PHP or Go backend.
* REST or GraphQL API.
* Any suitable database.

Choose PHP and REST API for this implementation.
Do not replace the required backend with Node.js or Firebase.
3. Technology Stack
Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router
* TanStack Query
* Lucide React
* React Hook Form
* Zod

Backend

* PHP
* Laravel
* RESTful API
* Laravel Sanctum
* Eloquent ORM
* Laravel middleware
* Form Request validation

Database

* PostgreSQL or MySQL
* Database migrations
* Seeders
* Factories
* Relational database architecture

Testing

* PHPUnit or Pest
* Vitest
* React Testing Library
* Playwright
* GitHub Actions

Development

* Git
* GitHub
* Docker and Docker Compose where appropriate
* Environment-based configuration

Deployment

* Vercel or another suitable frontend hosting service.
* A compatible free-tier PHP backend hosting service.
* A persistent database hosting service.

Verify current hosting compatibility and limitations before selecting services.
Use stable, compatible dependency versions.
4. UI/UX Design and Visual Identity
Reference website:
https://www.eneba.com/
Study the current Eneba website before implementing the interface.
The application should closely resemble Eneba's visual identity.
Design requirements

* Dark navy backgrounds.
* Purple and violet accents.
* Modern gaming marketplace appearance.
* High-quality game artwork.
* Professional typography.
* Consistent spacing.
* Rounded cards and buttons.
* Subtle hover effects.
* Responsive navigation.
* Platform indicators.
* Region indicators.
* Discount badges.
* Clear pricing.
* Professional loading skeletons.
* Consistent iconography.

The website must look like a real commercial marketplace rather than a basic university project.
Create a centralized design system containing:

* Color palette.
* Typography.
* Spacing system.
* Border radius.
* Buttons.
* Input fields.
* Product cards.
* Navigation components.
* Modals.
* Badges.
* Notifications.

Support:

* Desktop.
* Laptop.
* Tablet.
* Mobile.

Use appropriate licensed assets or clearly documented demonstration artwork.
Do not copy proprietary source code.
5. Homepage
Build a professional homepage inspired by Eneba.
Homepage sections

1. Header and navigation.
2. Global search bar.
3. Promotional hero banner.
4. Best-selling games.
5. Featured deals.
6. Trending products.
7. Popular platforms.
8. Recently added products.
9. Footer.

Backend-driven content
Every homepage section must retrieve its content from the backend.
Each block must have its own backend service or independently managed database content.
The frontend must only display the data it receives.
Do not hardcode:

* Product names.
* Product prices.
* Product descriptions.
* Product images.
* Promotional banners.
* Featured products.
* Best sellers.
* Discount information.

Create appropriate backend endpoints for homepage sections.
Include:

* Loading states.
* Error states.
* Empty states.
* Responsive layouts.

6. Marketplace Store
Create a complete product catalog.
Visitors must be able to browse every product available in the marketplace.
Features

* Product grid.
* Pagination.
* Search by name.
* Platform filters.
* Region filters.
* Minimum and maximum price filters.
* Sorting by price.
* Sorting by popularity.
* Sorting by newest products.
* Clear all filters.
* Responsive filter sidebar.
* Product count.

Supported platforms

* Steam
* PlayStation
* Xbox
* Nintendo
* Epic Games
* EA App
* Ubisoft Connect

Product card
Each product card should display:

* Game cover.
* Product name.
* Platform.
* Region.
* Starting price.
* Original price where applicable.
* Discount percentage.
* Availability.

Use reusable product card components.
Perform filtering, sorting, and pagination through the backend API.
Preserve filter selections when navigating between pages.
7. Global Search
Implement a global search system accessible from anywhere in the application.
Requirements

* Search by product name.
* Partial name matching.
* Reasonable typo tolerance.
* Case-insensitive matching.
* Search suggestions.
* Debounced requests.
* Search results page.
* Clear search button.
* Keyboard navigation.
* Empty results message.

Example:
Searching for "Minecrft" should return "Minecraft" when possible.
Choose a practical search implementation appropriate for the database.
Document the search algorithm and its limitations.
8. Product Details Page
Create a professional product details page.
Product information

* Large game cover.
* Product title.
* Description.
* Platform.
* Region.
* Product type.
* Supported languages.
* Available seller offers.
* Starting price.
* Availability.

Seller offers
Display multiple offers from different sellers.
Each offer should contain:

* Seller name.
* Seller rating.
* Price.
* Available stock.
* Buy button.

Allow customers to compare offers and select their preferred seller.
The selected seller offer must be added to the shopping cart.
9. Shopping Cart
Implement a fully functional shopping cart.
Features

* Add products.
* Remove products.
* Change quantity where supported.
* Display selected seller.
* Display product price.
* Display subtotal.
* Display total.
* Persist cart across page refreshes.
* Prevent purchases exceeding available stock.
* Empty cart state.
* Proceed to checkout.

The backend must be the authoritative source for prices and stock availability.
Do not rely on prices submitted by the frontend.
10. Authentication
Implement a complete account system.
Features

* User registration.
* User login.
* User logout.
* Authentication persistence.
* Form validation.
* Clear error messages.
* Protected routes.
* User profile.
* Order history.

Checkout and order history must only be available to authenticated users.
If a visitor attempts to checkout without signing in, redirect them to the login page and return them to checkout after successful authentication.
Use the framework's established authentication capabilities.
Keep account and customer information private.
11. Checkout and Payment
Implement a complete simulated checkout system.
No real money must be involved.
Purchase flow

1. User visits homepage or searches for a product.
2. User opens the product page.
3. User selects a seller offer.
4. User adds the offer to the cart.
5. User proceeds to checkout.
6. Authentication is required.
7. User reviews the order.
8. User completes simulated payment.
9. Backend creates the order.
10. Backend allocates a unique demonstration key.
11. User receives order confirmation.
12. User accesses the purchased key through order history.

Payment simulation

* Clearly identify payment as simulated.
* Do not collect real credit card information.
* Do not integrate live payments.
* Support successful payment.
* Support failed payment.
* Prevent duplicate order processing.
* Prevent selling the same key twice.
* Validate prices and stock before completing an order.

Use database transactions for order creation and digital key allocation.
12. Digital Key Delivery
Implement a digital key management system.
Requirements

* Generate fictional demonstration keys.
* Track available and sold keys.
* Associate purchased keys with orders.
* Display keys only to the purchasing user.
* Provide a copy-to-clipboard button.
* Prevent duplicate key allocation.
* Keep unsold keys out of public responses.

Clearly identify all keys as demonstration keys.
Do not use real activation keys.
13. Database Architecture
Design a normalized relational database.
Suggested entities

* Users
* Products
* Platforms
* Regions
* Sellers
* Offers
* DigitalKeys
* Carts
* CartItems
* Orders
* OrderItems
* Payments
* HomepageBanners
* HomepageSections

Define:

* Primary keys.
* Foreign keys.
* Relationships.
* Indexes.
* Unique constraints.
* Validation rules.
* Timestamps.

Create:

* Database migrations.
* Factories.
* Seeders.
* Entity relationship diagram.

Seed the database with approximately 30–50 realistic gaming products and multiple seller offers.
Include enough variation to demonstrate:

* Filtering.
* Sorting.
* Search.
* Discounts.
* Stock availability.
* Seller comparison.
* Checkout.

14. REST API
Create a consistent and documented REST API.
Authentication

* POST /api/register
* POST /api/login
* POST /api/logout
* GET /api/user

Homepage

* GET /api/homepage
* GET /api/banners
* GET /api/best-sellers
* GET /api/deals

Products

* GET /api/products
* GET /api/products/{id}
* GET /api/products/{id}/offers
* GET /api/search

Cart

* GET /api/cart
* POST /api/cart/items
* PATCH /api/cart/items/{id}
* DELETE /api/cart/items/{id}

Checkout

* POST /api/checkout

Orders

* GET /api/orders
* GET /api/orders/{id}

Use:

* Appropriate HTTP status codes.
* Consistent JSON responses.
* Validation error messages.
* Pagination metadata.
* Typed frontend API responses.

Document all endpoints and their expected inputs and outputs.
15. Software Architecture
Use modular and maintainable architecture.
Frontend structure
src/

* components/
* pages/
* layouts/
* hooks/
* services/
* types/
* context/
* utils/
* styles/
* routes/

Backend structure

* Controllers
* Models
* Services
* Form Requests
* Middleware
* Resources
* Migrations
* Seeders
* Tests

Architectural principles

* Separation of concerns.
* Single responsibility.
* Reusable components.
* Type-safe frontend.
* Centralized API communication.
* Consistent naming conventions.
* Environment-based configuration.
* Avoid unnecessary dependencies.
* Avoid overengineering.
* Keep business logic outside controllers.

Explain major architectural decisions in simple English.
The code must be understandable by a junior developer.
16. Security and Privacy Requirements
Security and privacy are mandatory project requirements.
Security objectives

* Protect customer accounts.
* Protect personal information.
* Restrict private orders to their owners.
* Protect purchased digital keys.
* Prevent unauthorized account access.
* Preserve accurate prices and order totals.
* Protect marketplace data.
* Keep confidential information private.
* Prevent duplicate purchases and key allocation.

Security acceptance criteria

* Authentication and authorization requirements are satisfied.
* Private information is not publicly exposed.
* Unauthorized requests are rejected.
* Customer information remains protected throughout checkout.
* Credentials are not included in the repository.
* Only fictional payment information is used.
* Security requirements receive appropriate independent review before deployment.
* Known security limitations are documented.

Use established framework capabilities and professionally maintained dependencies.
Do not claim the application is completely secure.
Do not claim a security review has passed without actual verification.
Security documentation
Create a SECURITY.md file containing:

* Security objectives.
* Data protection requirements.
* Security assumptions.
* Authentication requirements.
* Privacy requirements.
* Known limitations.
* Review status.
* Outstanding security concerns.
* Responsible reporting contact information.

Document unresolved concerns honestly.
Do not publicly deploy the application with known critical security issues.
17. Automated Testing and Quality Assurance
Testing must be an essential part of development, not an afterthought.
Act as a dedicated QA engineer throughout the project.
Backend testing
Use PHPUnit or Pest.
Test:

* User registration.
* User login.
* User logout.
* Product listing.
* Product details.
* Product filtering.
* Product sorting.
* Search.
* Pagination.
* Seller offers.
* Cart operations.
* Successful checkout.
* Failed simulated payment.
* Insufficient stock.
* Duplicate order prevention.
* Digital key allocation.
* Order ownership.
* Order history.
* Price consistency.

Frontend testing
Use Vitest and React Testing Library.
Test:

* Navigation.
* Product cards.
* Homepage sections.
* Search functionality.
* Filter functionality.
* Sorting.
* Cart interactions.
* Authentication forms.
* Form validation.
* Protected routes.
* Checkout interface.
* Loading states.
* Error states.
* Empty states.

End-to-end testing
Use Playwright.
Test the complete customer journey:

1. Open homepage.
2. Search for a product.
3. Open product details.
4. Compare seller offers.
5. Add an offer to the cart.
6. Register or log in.
7. Proceed to checkout.
8. Complete simulated payment.
9. Receive order confirmation.
10. View the purchased demonstration key.

Edge-case testing
Include:

* Empty search results.
* Empty shopping cart.
* Invalid form inputs.
* Out-of-stock products.
* Failed simulated payments.
* Duplicate checkout submissions.
* API failures.
* Slow network connections.
* Expired sessions.
* Mobile layouts.
* Tablet layouts.
* Missing product images.
* Pagination boundaries.

Testing documentation
Create TESTING.md containing:

* Testing strategy.
* Testing tools.
* Environment setup.
* Commands for running tests.
* Test cases.
* Expected results.
* Actual results.
* Manual testing checklist.
* Known limitations.

Never fabricate test results.
Do not claim tests passed unless they were actually executed successfully.
18. Continuous Integration
Configure GitHub Actions.
The CI workflow should include:

* Dependency installation.
* TypeScript compilation.
* Frontend linting.
* Backend code quality checks.
* Backend automated tests.
* Frontend automated tests.
* Production build verification.
* End-to-end tests where practical.

Failed checks must be clearly reported.
Do not deploy automatically when required checks fail.
Document how the CI pipeline works.
19. User Experience
The application must provide:

* Responsive layouts.
* Accessible navigation.
* Keyboard support.
* Form validation.
* Loading indicators.
* Skeleton screens.
* Toast notifications.
* Error handling.
* Empty states.
* Confirmation messages.
* Breadcrumb navigation.
* Consistent visual feedback.

Every visible button must perform its intended action.
Avoid non-functional placeholders.
Include clear feedback when:

* A product is added to the cart.
* A product is removed.
* Login succeeds or fails.
* Registration succeeds or fails.
* Payment succeeds or fails.
* An order is created.
