import MusicPlayer from "@/components/MusicPlayer";
import { useState } from "react";
import api from "@/utils/api";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const [hiveUsername, setHiveUsername] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleHiveLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    
    try {
      const username = hiveUsername.trim().toLowerCase();
      
      if (!username) {
        setMessage("Please enter your Hive username");
        setLoading(false);
        return;
      }

      // Check if Hive Keychain is available
      if (!window.hive_keychain) {
        setMessage("Please install Hive Keychain extension!");
        setLoading(false);
        window.open("https://hive-keychain.com/", "_blank");
        return;
      }

      // First verify the account exists
      setMessage("Verifying Hive account...");
      const verifyRes = await api.post("/auth/verify-hive-account", {
        username: username,
      });

      if (!verifyRes.data.exists) {
        setMessage("Hive account not found!");
        setLoading(false);
        return;
      }

      // Request signature from Hive Keychain for authentication
      setMessage("Please approve the signature request in Hive Keychain...");
      const authMessage = `AlgoQuest Login - ${new Date().toISOString()}`;
      
      window.hive_keychain.requestSignBuffer(
        username,
        authMessage,
        "Posting",
        async (response) => {
          console.log("Keychain response:", response);
          
          if (response.success) {
            try {
              setMessage("Authenticating...");
              
              // Send authentication request to backend
              const loginRes = await api.post("/auth/hive-login", {
                username: username,
                signature: response.result,
                message: authMessage,
              });

              const { token, user } = loginRes.data;
              
              // Store user data and token
              login(user, token, rememberMe);
              
              setMessage("Login successful! Welcome to AlgoQuest!");
              setLoading(false);
              
              // Redirect to home page
              setTimeout(() => {
                router.push("/home");
              }, 1000);
            } catch (err) {
              console.error("Login error:", err);
              setMessage(err.response?.data?.message || "Login failed. Please try again.");
              setLoading(false);
            }
          } else {
            console.log("Keychain cancelled or failed:", response);
            setMessage(response.message || "Authentication cancelled.");
            setLoading(false);
          }
        }
      );
    } catch (err) {
      console.error("Verification error:", err);
      setMessage(err.response?.data?.message || "Error verifying account.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image with heavy blur */}
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-md scale-110"
        style={{ backgroundImage: "url('/assets/images/background-image.png')" }}
      ></div>

      <MusicPlayer />

      {/* Dark overlay to enhance contrast */}
      <div className="absolute inset-0 bg-black opacity-75"></div>

      {/* Toast */}
      {message && (
        <div className="fixed top-4 right-4 bg-black bg-opacity-80 text-white px-4 py-2 rounded-lg shadow-md z-50">
          {message}
        </div>
      )}

      {/* Login Form */}
      <div className="relative z-10 bg-black bg-opacity-70 backdrop-blur-lg p-8 rounded-xl shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-6 text-white">
          🔐 Login to AlgoQuest
        </h1>

        <div className="mb-6 p-4 bg-purple-900 bg-opacity-40 rounded-lg border border-purple-600">
          <p className="text-gray-300 text-sm text-center">
            🔑 Login with your <strong>Hive</strong> account using <strong>Hive Keychain</strong>
          </p>
        </div>

        <form onSubmit={handleHiveLogin} className="space-y-6">
          <div>
            <label className="block text-gray-300 mb-1">Hive Username</label>
            <input
              type="text"
              value={hiveUsername}
              onChange={(e) => setHiveUsername(e.target.value)}
              required
              disabled={loading}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 disabled:opacity-50"
              placeholder="Enter your Hive username"
            />
            <p className="text-xs text-gray-400 mt-1">
              Don't have a Hive account? <a href="https://signup.hive.io" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Create one here</a>
            </p>
          </div>

          {/* Remember Me checkbox */}
          <div className="flex items-center justify-between text-gray-300">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                disabled={loading}
                className="form-checkbox h-4 w-4 text-purple-600"
              />
              <span className="text-sm">Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-700 hover:bg-purple-600 text-white font-semibold py-3 rounded-lg shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Authenticating..." : "Login with Hive Keychain"}
          </button>

          <div className="mt-4 p-3 bg-gray-800 bg-opacity-50 rounded text-xs text-gray-400">
            <p className="mb-2">📌 <strong>How it works:</strong></p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Enter your Hive username</li>
              <li>Click login and authorize via Hive Keychain</li>
              <li>Start playing AlgoQuest!</li>
            </ol>
          </div>
        </form>
      </div>
    </div>
  );
}
