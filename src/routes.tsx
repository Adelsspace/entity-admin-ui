import App from "./App";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import PricePlansPage from "./pages/PricePlansPage";
import PagesPage from "./pages/PagesPage";

const routes = [
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "products", element: <ProductsPage /> },
      { path: "price-plans", element: <PricePlansPage /> },
      { path: "pages", element: <PagesPage /> },
    ],
  },
];

export default routes;
