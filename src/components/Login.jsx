import { useState } from "react";
// import AccountSettings from "./AccountSettings";
import { useNavigate } from "react-router-dom";

function Login() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const clickHandler = () => {
    if (!name || !email) {
      alert("Please fill in all fields");
      return;
    }
    navigate("/account", {
      state: {
        name: name,
        email: email,
      },
    });
  };
  return (
    <div className="min-h-screen flex justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm space-y-4">
        <h2 className="text-2xl font-bold">Signin to your PopX account</h2>
        <p className="text-gray-500">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit,
        </p>
        <input
          type="name"
          required
          placeholder="Enter your name"
          className="w-full border rounded p-2 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          required
          placeholder="Enter email address"
          className="w-full border rounded p-2 text-sm"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          required
          placeholder="Enter password"
          className="w-full border rounded p-2 text-sm"
        />
        <button
            type="submit"
          onClick={clickHandler}
          className="w-full bg-gray-300 text-gray-700 py-2 rounded-md"
        >
          Login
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

export default Login;
