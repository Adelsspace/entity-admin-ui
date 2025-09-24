import { NavLink, Outlet } from "react-router-dom";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="mb-6">
        <nav className="flex gap-4">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "font-bold" : "text-gray-600"
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/products"
            className={({ isActive }) =>
              isActive ? "font-bold" : "text-gray-600"
            }
          >
            Products
          </NavLink>
          <NavLink
            to="/price-plans"
            className={({ isActive }) =>
              isActive ? "font-bold" : "text-gray-600"
            }
          >
            Price Plans
          </NavLink>
          <NavLink
            to="/pages"
            className={({ isActive }) =>
              isActive ? "font-bold" : "text-gray-600"
            }
          >
            Pages
          </NavLink>
        </nav>
      </header>

      <main className="mb-20">
        <Outlet />
      </main>
    </div>
  );
}
