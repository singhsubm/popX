import { useNavigate } from 'react-router-dom';

function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-end justify-center bg-gray-50 p-4">
      <div className="text-center space-y-4 mb-6">
        <h1 className="text-2xl font-bold">Welcome to PopX</h1>
        <p className="text-gray-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit,</p>
        <button
          onClick={() => navigate('/register')}
          className="w-full bg-purple-600 text-white py-2 rounded-md"
        >
          Create Account
        </button>
        <button
          onClick={() => navigate('/login')}
          className="w-full bg-purple-200 text-purple-800 py-2 rounded-md"
        >
          Already Registered? Login
        </button>
      </div>
    </div>
  );
}

export default Welcome;
