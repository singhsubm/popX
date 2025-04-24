import { useLocation, useNavigate } from "react-router-dom";

function AccountSettings() {
    const navigate = useNavigate();

    const location = useLocation();
    const { name, email } = location.state || {};
    return (
      <div className="min-h-screen flex justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm space-y-4">
        <h2 className="text-3xl font-semibold mb-4 text-center">Account Settings</h2>
        <div className="flex items-center space-x-4 bg-white p-4 rounded shadow">
          <img
            src="https://randomuser.me/api/portraits/women/44.jpg"
            alt="User"
            className="w-16 h-16 rounded-full"
          />
          <div>
            <h3 className="font-bold">{name || "Unknown User"}</h3>
            <p className="text-sm text-gray-600">{email || "Unknown Email"}</p>
            <p className="mt-2 text-gray-700 text-sm">
              Lorem Ipsum Dolor Sit Amet, Consetetur Sadipscing Elitr, Sed Diam Nonumy Eirmod Tempor Invidunt...
            </p>
          </div>
        </div>
          <button 
            onClick={() => navigate("/")}
            className="w-full bg-purple-200 text-purple-800 py-2 rounded-md"
        >
            Home
        </button>
        </div>
      </div>
    );
  }
  
  export default AccountSettings;
  