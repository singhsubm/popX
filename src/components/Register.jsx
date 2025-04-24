import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const clickHandler = () => {
    if (!name || !email) {
      alert("Please fill in all fields");
      return;
    }
    navigate("/account", {
      state: { name, email },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-4 bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold text-center">Create your PopX account</h2>

        <input
          type="text"
          placeholder="Full Name"
          className="w-full border rounded p-2 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="tel"
          placeholder="Phone number"
          className="w-full border rounded p-2 text-sm"
        />

        <input
          type="email"
          placeholder="Email address"
          className="w-full border rounded p-2 text-sm"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border rounded p-2 text-sm"
        />

        <input
          type="text"
          placeholder="Company name"
          className="w-full border rounded p-2 text-sm"
        />

        <div className="flex items-center justify-between text-sm mt-2">
          <span className="font-medium">Are you an Agency?</span>
          <div className="flex items-center gap-4">
            <label><input type="radio" name="agency" defaultChecked /> Yes</label>
            <label><input type="radio" name="agency" /> No</label>
          </div>
        </div>

        <button
          onClick={clickHandler}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-md mt-4"
        >
          Create Account
        </button>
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

export default Register;
