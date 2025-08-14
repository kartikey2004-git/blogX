import Header from "@/components/Header";
import { Outlet } from "react-router-dom";

const AppLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
      <footer className="bg-gray-900 text-gray-400 py-6 mt-auto border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-7xl mx-auto text-center">
            <p className="text-gray-300">
              © {new Date().getFullYear()} BlogX — Made with ❤️ by{" "}
              <a
                href="https://github.com/kartikey2004-git"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-400"
              >
                Kartikey Bhatnagar
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;
